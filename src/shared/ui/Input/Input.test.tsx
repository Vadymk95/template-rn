import { render } from '@testing-library/react-native';

import { Input } from '@/shared/ui/Input/Input';
import { expectAccessibleControl, TEXT_FIELD_ROLE } from '@/test/a11y';
import { renderOnWeb, tagAttributes } from '@/test/webDom';

const loadInput = () => require('@/shared/ui/Input/Input').Input;

describe('Input', () => {
    it('exposes the text field under its label', async () => {
        await expectAccessibleControl(<Input label="Task title" />, {
            role: TEXT_FIELD_ROLE,
            name: 'Task title'
        });
    });

    it('marks the input invalid and exposes the error as an accessibility hint', async () => {
        const { getByLabelText, getByText } = await render(
            <Input label="Task title" error="Title is required" />
        );

        const input = getByLabelText('Task title');

        expect(getByText('Title is required')).toBeTruthy();
        expect(input.props['aria-disabled']).toBe(false);
        expect(input.props['aria-invalid']).toBe(true);
        expect(input.props['accessibilityHint']).toBe('Title is required');
    });

    it('announces a read-only field as disabled, and drops it again, as it becomes editable', async () => {
        const { getByLabelText, rerender } = await render(
            <Input label="Task title" editable={false} />
        );

        expect(getByLabelText('Task title').props['aria-disabled']).toBe(true);

        await rerender(<Input label="Task title" />);
        expect(getByLabelText('Task title').props['aria-disabled']).toBe(false);
    });

    // react-native-web maps `aria-*` props to the DOM and ignores `accessibilityState`, so a disabled
    // field is only announced as one on web when it is written as `aria-disabled`.
    it('puts its disabled and invalid state on the DOM input as aria attributes on web', () => {
        const readOnly = tagAttributes(
            renderOnWeb(loadInput, { label: 'Task title', editable: false }),
            'input'
        );
        const failing = tagAttributes(
            renderOnWeb(loadInput, { label: 'Task title', error: 'Title is required' }),
            'input'
        );

        expect(readOnly).toMatchObject({ 'aria-label': 'Task title', 'aria-disabled': 'true' });
        expect(failing).toMatchObject({ 'aria-label': 'Task title', 'aria-invalid': 'true' });
        expect(failing).not.toHaveProperty('aria-disabled');
    });
});
