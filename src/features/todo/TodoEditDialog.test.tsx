import { fireEvent, render } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { TodoEditDialog } from '@/features/todo/TodoEditDialog';
import type { Todo } from '@/store/todo/types';

jest.mock('@/shared/ui/Dialog/Dialog', () => ({
    Dialog: ({
        children,
        visible,
        onClose: _onClose
    }: {
        children: ReactNode;
        visible: boolean;
        onClose: () => void;
    }) => {
        const ReactNative = require('react-native');

        return (
            <ReactNative.View>
                <ReactNative.Text>{visible ? 'dialog-open' : 'dialog-closed'}</ReactNative.Text>
                {children}
            </ReactNative.View>
        );
    }
}));

const sampleTodo: Todo = {
    id: 'todo-1713596400000',
    title: 'Review onboarding copy',
    completed: false,
    createdAt: '2024-04-20T08:00:00.000Z',
    updatedAt: '2024-04-20T08:00:00.000Z'
};

describe('TodoEditDialog', () => {
    it('refuses an empty trimmed title: the message shows, the typed text stays, nothing is saved', async () => {
        const onSaveTodo = jest.fn();
        const onClose = jest.fn();
        const { getByPlaceholderText, getByRole, getByText } = await render(
            <TodoEditDialog todo={sampleTodo} onClose={onClose} onSaveTodo={onSaveTodo} />
        );

        await fireEvent.changeText(getByPlaceholderText('todo:form.titlePlaceholder'), '   ');
        await fireEvent.press(getByRole('button', { name: 'todo:actions.saveSubmit' }));

        expect(getByText('todo:form.titleRequired')).toBeTruthy();
        expect(getByPlaceholderText('todo:form.titlePlaceholder')).toHaveProperty(
            'props.value',
            '   '
        );
        expect(onSaveTodo).not.toHaveBeenCalled();
        expect(onClose).not.toHaveBeenCalled();
    });

    it('submits a trimmed title, calls onSaveTodo, and closes', async () => {
        const onClose = jest.fn();
        const onSaveTodo = jest.fn();
        const { getByPlaceholderText, getByRole } = await render(
            <TodoEditDialog todo={sampleTodo} onClose={onClose} onSaveTodo={onSaveTodo} />
        );

        await fireEvent.changeText(
            getByPlaceholderText('todo:form.titlePlaceholder'),
            '  Updated title  '
        );
        await fireEvent.press(getByRole('button', { name: 'todo:actions.saveSubmit' }));

        expect(onSaveTodo).toHaveBeenCalledWith(sampleTodo.id, 'Updated title');
        expect(onClose).toHaveBeenCalled();
    });
});
