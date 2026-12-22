import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';

import { useStoreReady } from '@/hooks/useStoreReady';
import { logger } from '@/lib/logger';
import { SECURE_STORAGE_KEYS } from '@/lib/storageKeys';
import { useUserStore } from '@/store/user/userStore';

describe('useUserStore', () => {
    beforeEach(async () => {
        jest.clearAllMocks();
        await act(async () => {
            await useUserStore.getState().logout();
        });
    });

    it('setUser persists username and stores token in secure storage', async () => {
        const { result } = await renderHook(() => useUserStore());
        await act(async () => {
            await result.current.setUser({ username: 'alice', token: 'tok' });
        });
        expect(result.current.username).toBe('alice');
        expect(SecureStore.setItemAsync).toHaveBeenCalledWith(SECURE_STORAGE_KEYS.authToken, 'tok');
    });

    it('logout clears username and secure token', async () => {
        const { result } = await renderHook(() => useUserStore());
        await act(async () => {
            await result.current.setUser({ username: 'alice', token: 'tok' });
        });
        await act(async () => {
            await result.current.logout();
        });
        expect(result.current.username).toBeNull();
        expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(SECURE_STORAGE_KEYS.authToken);
    });

    it('persisted AsyncStorage payload never includes the auth token (partialize)', async () => {
        const { result } = await renderHook(() => useUserStore());
        await act(async () => {
            await result.current.setUser({ username: 'bob', token: 'super-secret' });
        });
        const raw = await AsyncStorage.getItem('user');
        expect(raw).toBeTruthy();
        expect(raw).not.toContain('super-secret');
        if (!raw) {
            throw new Error('expected persisted state');
        }
        const parsed = JSON.parse(raw) as { state?: Record<string, unknown> };
        expect(parsed.state).toBeDefined();
        expect(parsed.state).not.toHaveProperty('token');
        expect(parsed.state).not.toHaveProperty('_hasHydrated');
    });

    it('setHasHydrated drives useStoreReady for root layout gating', async () => {
        const { result } = await renderHook(() => ({
            ready: useStoreReady(),
            hydrated: useUserStore((state) => state._hasHydrated)
        }));

        await act(() => {
            useUserStore.getState().setHasHydrated(false);
        });
        expect(result.current.ready).toBe(false);
        expect(result.current.hydrated).toBe(false);

        await act(() => {
            useUserStore.getState().setHasHydrated(true);
        });
        expect(result.current.ready).toBe(true);
        expect(result.current.hydrated).toBe(true);
    });

    it('logout clears username but does not reset hydration (avoids splash flash)', async () => {
        await act(() => {
            useUserStore.getState().setHasHydrated(true);
        });
        const { result } = await renderHook(() => useUserStore());
        await act(async () => {
            await result.current.setUser({ username: 'alice', token: 'tok' });
        });
        await act(async () => {
            await result.current.logout();
        });
        expect(result.current.username).toBeNull();
        expect(useUserStore.getState()._hasHydrated).toBe(true);
    });

    it('reports hydrated and logs the error when the saved data cannot be read', async () => {
        const failure = new Error('storage unreadable');
        const errorLog = jest.spyOn(logger, 'error').mockImplementation(() => undefined);
        jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(failure);
        await act(() => {
            useUserStore.getState().setHasHydrated(false);
        });

        await act(async () => {
            await useUserStore.persist.rehydrate();
        });

        expect(useUserStore.getState()._hasHydrated).toBe(true);
        expect(errorLog).toHaveBeenCalledWith(expect.any(String), failure);
    });
});
