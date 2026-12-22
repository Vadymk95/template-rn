import { fireEvent, render } from '@testing-library/react-native';
import { Text } from 'react-native';

import { Button } from '@/shared/ui/Button/Button';
import { expectAccessibleControl } from '@/test/a11y';
import { renderOnWeb, tagAttributes } from '@/test/webDom';

const loadButton = () => require('@/shared/ui/Button/Button').Button;

describe('Button', () => {
    it('exposes a button role and its label to assistive technology', async () => {
        await expectAccessibleControl(<Button label="Create task" />, {
            role: 'button',
            name: 'Create task'
        });
    });

    it('takes its name from accessibilityLabel when it renders custom content', async () => {
        await expectAccessibleControl(
            <Button accessibilityLabel="Open menu">
                <Text>...</Text>
            </Button>,
            { role: 'button', name: 'Open menu' }
        );
    });

    it('calls onPress', async () => {
        const onPress = jest.fn();
        const { getByRole } = await render(<Button label="Create task" onPress={onPress} />);

        await fireEvent.press(getByRole('button'));

        expect(onPress).toHaveBeenCalledTimes(1);
    });

    it('prevents presses while disabled or loading', async () => {
        const onPress = jest.fn();
        const disabledRender = await render(<Button label="Disabled" onPress={onPress} disabled />);

        await fireEvent.press(disabledRender.getByRole('button'));
        expect(onPress).not.toHaveBeenCalled();

        await disabledRender.unmount();

        const loadingRender = await render(<Button label="Loading" onPress={onPress} loading />);
        const loadingButton = loadingRender.getByRole('button', {
            name: 'Loading',
            busy: true,
            disabled: true
        });

        await fireEvent.press(loadingButton);

        expect(onPress).not.toHaveBeenCalled();
    });

    it('announces busy and disabled while loading, and drops both afterwards', async () => {
        const { getByRole, queryByRole, rerender } = await render(<Button label="Save" />);

        expect(queryByRole('button', { name: 'Save', busy: true })).toBeNull();
        expect(queryByRole('button', { name: 'Save', disabled: true })).toBeNull();

        await rerender(<Button label="Save" loading />);
        expect(getByRole('button', { name: 'Save', busy: true, disabled: true })).toBeTruthy();

        await rerender(<Button label="Save" />);
        expect(queryByRole('button', { name: 'Save', busy: true })).toBeNull();
        expect(queryByRole('button', { name: 'Save', disabled: true })).toBeNull();
    });

    // react-native-web maps `aria-*` props to the DOM and ignores `accessibilityState`, so the busy
    // state only reaches a browser (and its screen reader) when it is written as `aria-busy`.
    it('puts its busy and disabled state on the DOM node as aria attributes on web', () => {
        const loading = tagAttributes(renderOnWeb(loadButton, { label: 'Save', loading: true }));
        const disabled = tagAttributes(renderOnWeb(loadButton, { label: 'Save', disabled: true }));
        const idle = tagAttributes(renderOnWeb(loadButton, { label: 'Save' }));

        expect(loading).toMatchObject({
            role: 'button',
            'aria-label': 'Save',
            'aria-busy': 'true',
            'aria-disabled': 'true'
        });
        expect(disabled).toMatchObject({ 'aria-busy': 'false', 'aria-disabled': 'true' });
        expect(idle).toMatchObject({ 'aria-busy': 'false' });
        expect(idle).not.toHaveProperty('aria-disabled');
    });
});
