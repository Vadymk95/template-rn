/**
 * The one API client: it sends the stored token and parses every answer through a Zod schema before it
 * reaches application code, so backend drift fails at the boundary with `SchemaValidationError` and not
 * as a blank screen three components deep. A store release takes days, so a bad shape in production is
 * already in users' hands before a fix can reach them.
 *
 * It takes a path, never a full address: the address is `EXPO_PUBLIC_API_URL` plus the path, so the
 * token can only go to our own API. The leading `/` is in the type: without it a path could continue
 * the host name. Use `safeFetchQueryFn(path, schema)` as a TanStack Query
 * `queryFn`, `safeFetch(path, schema)` for a direct call. Types come from the schema:
 * `z.infer<typeof Schema>`, never written twice.
 */
import type { QueryFunction } from '@tanstack/react-query';
import type { z } from 'zod';

import { env } from '@/env';
import { getAuthToken } from '@/lib/secureToken';

/** Thrown when an answer fails the schema; carries the URL and the Zod issues. */
export class SchemaValidationError extends Error {
    // Declared separately: parameter properties are forbidden under `verbatimModuleSyntax`.
    readonly url: string;
    readonly issues: z.core.$ZodIssue[];

    constructor(url: string, issues: z.core.$ZodIssue[]) {
        super(`Schema validation failed for ${url}: ${issues.length.toString()} issue(s)`);
        this.name = 'SchemaValidationError';
        this.url = url;
        this.issues = issues;
    }
}

/**
 * Thrown on a non-2xx answer. Carries the numeric `status` because the retry predicate in
 * `src/lib/queryClient.ts` skips 4xx only when the error has one.
 */
export class HttpError extends Error {
    readonly status: number;
    readonly url: string;

    constructor(url: string, status: number, statusText: string) {
        super(`HTTP ${status.toString()} ${statusText} (${url})`);
        this.name = 'HttpError';
        this.status = status;
        this.url = url;
    }
}

/**
 * Fetches `path` on our API with `Authorization: Bearer <token>` when a token is stored, and validates
 * the JSON answer against `schema`. Throws `HttpError` on non-2xx and `SchemaValidationError` on a bad
 * shape; both carry the full address.
 */
export const safeFetch = async <Schema extends z.ZodType>(
    path: `/${string}`,
    schema: Schema,
    init?: RequestInit
): Promise<z.infer<Schema>> => {
    const url = `${env.EXPO_PUBLIC_API_URL}${path}`;
    const token = await getAuthToken();
    const headers = new Headers(init?.headers);
    if (token !== null) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(url, { ...init, headers });

    if (!response.ok) {
        throw new HttpError(url, response.status, response.statusText);
    }

    const raw: unknown = await response.json();
    const parsed = schema.safeParse(raw);

    if (!parsed.success) {
        throw new SchemaValidationError(url, parsed.error.issues);
    }

    return parsed.data;
};

/** A TanStack Query `queryFn` that forwards the query `signal`, so cancellation reaches `fetch`. */
export const safeFetchQueryFn =
    <Schema extends z.ZodType>(
        path: `/${string}`,
        schema: Schema
    ): QueryFunction<z.infer<Schema>> =>
    ({ signal }) =>
        safeFetch(path, schema, { signal });
