import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import * as SplashScreen from 'expo-splash-screen';
import type { ReactElement } from 'react';

// The real router, real layouts, real i18n and real stores: the shared setup mocks the first two for
// unit tests, so they are put back here. Only native modules stay mocked.
jest.mock('expo-router', () => jest.requireActual('expo-router'));
jest.mock('react-i18next', () => jest.requireActual('react-i18next'));
jest.mock('../../../global.css', () => ({}));

// The Tasks screen throws while this flag is set: a render crash to reach the error screen with.
let mockCrash = false;
jest.mock('@/widgets/todo-workspace/TodoWorkspaceScreen', () => {
    const actual = jest.requireActual<{ TodoWorkspaceScreen: () => ReactElement }>(
        '@/widgets/todo-workspace/TodoWorkspaceScreen'
    );
    return {
        TodoWorkspaceScreen: () => {
            if (mockCrash) throw new Error('planted render crash');
            return actual.TodoWorkspaceScreen();
        }
    };
});

// The stores read AsyncStorage when `renderRouter` first loads `src/app`, so the read is held until then.
let finishLoading = (): void => undefined;

describe('app routes', () => {
    beforeAll(() => {
        jest.spyOn(AsyncStorage, 'getItem').mockImplementationOnce(
            () =>
                new Promise((resolve) => {
                    finishLoading = () => {
                        resolve(null);
                    };
                })
        );
    });

    it('shows no tab and keeps the splash until the saved data is loaded', async () => {
        await renderRouter('src/app');

        expect(screen.queryByText('Start')).toBeNull();
        expect(SplashScreen.hideAsync).not.toHaveBeenCalled();

        finishLoading();

        expect(await screen.findByText("What's inside")).toBeTruthy();
        expect(SplashScreen.hideAsync).toHaveBeenCalled();
    });

    it('opens Tasks and Settings from the tab bar with their real texts', async () => {
        finishLoading();
        await renderRouter('src/app');

        await fireEvent.press(await screen.findByText('Tasks'));
        expect(await screen.findByText('Your tasks')).toBeTruthy();

        await fireEvent.press(screen.getByText('Settings'));
        // Header, screen title and tab label: a missing bundle would leave the raw key `title` instead.
        expect(await screen.findAllByText('Settings')).toHaveLength(3);
    });

    it('shows the error screen when a screen crashes, and Try again brings the app back', async () => {
        const silenced = jest.spyOn(console, 'error').mockImplementation(() => undefined);
        mockCrash = true;
        finishLoading();
        await renderRouter('src/app');

        await fireEvent.press(await screen.findByText('Tasks'));
        expect(await screen.findByText('Something went wrong')).toBeTruthy();

        mockCrash = false;
        await fireEvent.press(screen.getByText('Try again'));
        expect(await screen.findByText('Tasks')).toBeTruthy();
        silenced.mockRestore();
    });
});
