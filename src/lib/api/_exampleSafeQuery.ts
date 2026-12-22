/**
 * Reference for `safeFetchQueryFn` in a `queryOptions()` factory: a key factory, a Zod schema as the
 * single source of the response type, and a path (the API origin is added by `safeFetch`). Wired to no
 * screen (leading underscore); delete it once a real `<domain>.queries.ts` uses the same pattern.
 */
import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod';

import { safeFetchQueryFn } from '@/lib/api/safeFetch';

const ExampleSchema = z.object({
    id: z.string(),
    message: z.string()
});

export type Example = z.infer<typeof ExampleSchema>;

const EXAMPLE_PATH = '/example';

export const exampleKeys = {
    all: ['example'] as const,
    detail: () => [...exampleKeys.all, 'detail'] as const
};

export const exampleOptions = () =>
    queryOptions({
        queryKey: exampleKeys.detail(),
        queryFn: safeFetchQueryFn(EXAMPLE_PATH, ExampleSchema),
        staleTime: 60_000
    });
