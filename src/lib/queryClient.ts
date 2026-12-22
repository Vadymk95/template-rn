import { focusManager, QueryClient } from '@tanstack/react-query';
import { type ReactElement, useEffect } from 'react';
import type { AppStateStatus } from 'react-native';
import { AppState, Platform } from 'react-native';

// Wire React Native AppState into TanStack Query — native apps do not emit
// `window focus` events. Without this, queries never refetch after foregrounding.
// The subscription lives in QueryClientAppStateBridge (mounted from the app shell)
// so the listener is not registered at module import time and cleans up on unmount.

// Offline-first (`networkMode: 'offlineFirst'`) needs `onlineManager` wired to
// @react-native-community/netinfo first: React Native has no online/offline events of its own.
// Server state lives in TanStack Query, never in a Zustand store.

const MINUTE_MS = 60_000;
const STALE_MINUTES = 1;
const GC_MINUTES = 5;

// A 4xx is the server telling us the request itself is wrong; retrying sends the
// same wrong request again. 5xx and transport failures are the retryable class.
const HTTP_CLIENT_ERROR_FLOOR = 400;
const HTTP_SERVER_ERROR_FLOOR = 500;

const getErrorStatus = (error: unknown): number | undefined => {
    if (error !== null && typeof error === 'object' && 'status' in error) {
        const status = (error as { status?: unknown }).status;
        return typeof status === 'number' ? status : undefined;
    }
    return undefined;
};

export const QueryClientAppStateBridge = (): ReactElement | null => {
    useEffect(() => {
        const sub = AppState.addEventListener('change', (status: AppStateStatus) => {
            if (Platform.OS !== 'web') {
                focusManager.setFocused(status === 'active');
            }
        });
        return () => {
            sub.remove();
        };
    }, []);
    return null;
};

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: STALE_MINUTES * MINUTE_MS,
            gcTime: GC_MINUTES * MINUTE_MS,
            retry: (failureCount, error) => {
                const status = getErrorStatus(error);
                if (
                    status !== undefined &&
                    status >= HTTP_CLIENT_ERROR_FLOOR &&
                    status < HTTP_SERVER_ERROR_FLOOR
                ) {
                    return false;
                }
                return failureCount < 2;
            },
            refetchOnWindowFocus: true
        }
    }
});
