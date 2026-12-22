import { fireEvent, render } from '@testing-library/react-native';

import { TODO_FILTERS } from '@/store/todo/constants';
import { mockTodos } from '@/store/todo/mockTodos';
import { useTodoStore } from '@/store/todo/todoStore';
import { TodoWorkspaceScreen } from '@/widgets/todo-workspace/TodoWorkspaceScreen';

jest.mock('@expo/vector-icons/Ionicons', () => ({
    __esModule: true,
    default: () => null
}));

const cloneTodos = () =>
    mockTodos.map((todo) => ({
        ...todo
    }));

describe('TodoWorkspaceScreen', () => {
    beforeEach(() => {
        useTodoStore.setState({
            todos: cloneTodos(),
            filter: TODO_FILTERS.all
        });
    });

    it('creates a task from the center dialog', async () => {
        const { getByPlaceholderText, getByRole, getByText, queryByText } = await render(
            <TodoWorkspaceScreen />
        );

        expect(queryByText('Plan MVP analytics')).toBeNull();

        await fireEvent.press(getByText('todo:actions.create'));
        await fireEvent.changeText(
            getByPlaceholderText('todo:form.titlePlaceholder'),
            'Plan MVP analytics'
        );
        await fireEvent.press(getByRole('button', { name: 'todo:actions.createSubmit' }));

        expect(getByText('Plan MVP analytics')).toBeTruthy();
    });

    it('resets the create dialog draft and validation when reopened', async () => {
        const { getByPlaceholderText, getByRole, getByText, queryByDisplayValue, queryByText } =
            await render(<TodoWorkspaceScreen />);

        await fireEvent.press(getByText('todo:actions.create'));
        await fireEvent.press(getByRole('button', { name: 'todo:actions.createSubmit' }));
        expect(getByText('todo:form.titleRequired')).toBeTruthy();

        await fireEvent.changeText(
            getByPlaceholderText('todo:form.titlePlaceholder'),
            'Draft task'
        );
        await fireEvent.press(getByRole('button', { name: 'todo:actions.cancel' }));
        await fireEvent.press(getByText('todo:actions.create'));

        expect(queryByText('todo:form.titleRequired')).toBeNull();
        expect(queryByDisplayValue('Draft task')).toBeNull();
        expect(getByPlaceholderText('todo:form.titlePlaceholder').props['value']).toBe('');
    });

    it('saves an edited task trimmed and shows it in the list', async () => {
        const { getByDisplayValue, getByLabelText, getByRole, getByText, queryByText } =
            await render(<TodoWorkspaceScreen />);

        await fireEvent.press(getByLabelText('todo:actions.edit: Send sprint summary'));
        await fireEvent.changeText(
            getByDisplayValue('Send sprint summary'),
            '  Send the summary  '
        );
        await fireEvent.press(getByRole('button', { name: 'todo:actions.saveSubmit' }));

        expect(getByText('Send the summary')).toBeTruthy();
        expect(queryByText('Send sprint summary')).toBeNull();
        // The list text is matched with whitespace normalised, so the stored value is checked too.
        expect(useTodoStore.getState().todos.map(({ title }) => title)).toContain(
            'Send the summary'
        );
    });

    it('shows toggled tasks in the completed filter', async () => {
        const { getByLabelText, getByRole, getByText, queryByText } = await render(
            <TodoWorkspaceScreen />
        );

        expect(queryByText('Review onboarding copy')).toBeTruthy();
        expect(queryByText('Book design review')).toBeTruthy();

        await fireEvent.press(getByLabelText('todo:actions.markComplete: Review onboarding copy'));
        await fireEvent.press(getByRole('button', { name: 'todo:filters.completed' }));

        expect(getByText('Review onboarding copy')).toBeTruthy();
        expect(getByText('Send sprint summary')).toBeTruthy();
        expect(queryByText('Book design review')).toBeNull();
    });
});
