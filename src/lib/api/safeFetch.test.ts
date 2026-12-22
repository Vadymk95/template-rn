import { QueryClient } from '@tanstack/react-query';
import * as SecureStore from 'expo-secure-store';
import { z } from 'zod';

import { env } from '@/env';
import { safeFetch, safeFetchQueryFn, SchemaValidationError } from '@/lib/api/safeFetch';
import { queryClient } from '@/lib/queryClient';

const TestSchema = z.object({
    id: z.string(),
    message: z.string()
});

// `src/test/setup.ts` sets the API origin.
const TEST_PATH = '/test';
const TEST_URL = `${env.EXPO_PUBLIC_API_URL}${TEST_PATH}`;

const okResponse = (body: unknown): Response =>
    ({
        ok: true,
        status: 200,
        statusText: 'OK',
        json: () => Promise.resolve(body)
    }) as unknown as Response;

const errorResponse = (status: number, statusText: string): Response =>
    ({
        ok: false,
        status,
        statusText,
        json: () => Promise.resolve(null)
    }) as unknown as Response;

const sentHeaders = (fetchMock: jest.Mock): Headers =>
    (fetchMock.mock.calls[0] as [string, RequestInit])[1].headers as Headers;

describe('safeFetch', () => {
    const originalFetch = global.fetch;

    beforeEach(() => {
        // Jest does not reset mocks between tests: a stored token from one case must not reach the next.
        (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);
    });

    afterEach(() => {
        global.fetch = originalFetch;
    });

    it('returns parsed data when the response matches the schema', async () => {
        global.fetch = jest.fn().mockResolvedValueOnce(okResponse({ id: '1', message: 'hi' }));

        await expect(safeFetch(TEST_PATH, TestSchema)).resolves.toStrictEqual({
            id: '1',
            message: 'hi'
        });
    });

    it('calls fetch with the API origin plus the path', async () => {
        const fetchMock = jest.fn().mockResolvedValueOnce(okResponse({ id: '1', message: 'hi' }));
        global.fetch = fetchMock;

        await safeFetch(TEST_PATH, TestSchema);

        expect((fetchMock.mock.calls[0] as [string, RequestInit])[0]).toBe(
            'https://api.example.com/test'
        );
    });

    it('sends the stored token as a bearer header', async () => {
        (SecureStore.getItemAsync as jest.Mock).mockResolvedValue('stored-token');
        const fetchMock = jest.fn().mockResolvedValueOnce(okResponse({ id: '1', message: 'hi' }));
        global.fetch = fetchMock;

        await safeFetch(TEST_PATH, TestSchema);

        expect(sentHeaders(fetchMock).get('Authorization')).toBe('Bearer stored-token');
    });

    it('sends no Authorization header when no token is stored', async () => {
        const fetchMock = jest.fn().mockResolvedValueOnce(okResponse({ id: '1', message: 'hi' }));
        global.fetch = fetchMock;

        await safeFetch(TEST_PATH, TestSchema);

        expect(sentHeaders(fetchMock).has('Authorization')).toBe(false);
    });

    it('still checks the answer against the schema when it sends a token', async () => {
        (SecureStore.getItemAsync as jest.Mock).mockResolvedValue('stored-token');
        global.fetch = jest.fn().mockResolvedValueOnce(okResponse({ id: 1, message: 'hi' }));

        await expect(safeFetch(TEST_PATH, TestSchema)).rejects.toBeInstanceOf(
            SchemaValidationError
        );
    });

    it('throws an HttpError carrying the numeric status and url on non-2xx', async () => {
        global.fetch = jest.fn().mockResolvedValueOnce(errorResponse(404, 'Not Found'));

        await expect(safeFetch(TEST_PATH, TestSchema)).rejects.toMatchObject({
            name: 'HttpError',
            status: 404,
            url: TEST_URL,
            message: `HTTP 404 Not Found (${TEST_URL})`
        });
    });

    it('throws SchemaValidationError with the url on shape drift', async () => {
        global.fetch = jest.fn().mockResolvedValueOnce(okResponse({ wrong: 'shape' }));

        await expect(safeFetch(TEST_PATH, TestSchema)).rejects.toMatchObject({
            name: 'SchemaValidationError',
            url: TEST_URL
        });
    });
});

describe('safeFetchQueryFn', () => {
    const originalFetch = global.fetch;

    // The app's own default `retry` predicate, with the backoff delay zeroed; nothing else differs.
    let client: QueryClient;

    beforeEach(() => {
        (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);
        client = new QueryClient({
            defaultOptions: {
                queries: { ...queryClient.getDefaultOptions().queries, retryDelay: 0 }
            }
        });
    });

    afterEach(() => {
        // Drops the query's 5-minute gc timer, which would hold the jest process open.
        client.clear();
        global.fetch = originalFetch;
    });

    it('forwards the query signal to fetch', async () => {
        const fetchMock = jest.fn().mockResolvedValueOnce(okResponse({ id: '1', message: 'hi' }));
        global.fetch = fetchMock;
        const controller = new AbortController();

        await safeFetchQueryFn(
            TEST_PATH,
            TestSchema
        )({
            signal: controller.signal,
            queryKey: ['test'],
            meta: undefined,
            client
        });

        expect((fetchMock.mock.calls[0] as [string, RequestInit])[1].signal).toBe(
            controller.signal
        );
    });

    it('does not retry a 404: the request is wrong and repeating it cannot help', async () => {
        const fetchMock = jest.fn().mockResolvedValue(errorResponse(404, 'Not Found'));
        global.fetch = fetchMock;

        await expect(
            client.query({
                queryKey: ['not-found'],
                queryFn: safeFetchQueryFn(TEST_PATH, TestSchema)
            })
        ).rejects.toThrow(`HTTP 404 Not Found (${TEST_URL})`);

        expect(fetchMock).toHaveBeenCalledTimes(1);
    });
});
