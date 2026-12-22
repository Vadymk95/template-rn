import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import { TodoForm } from '@/features/todo/TodoForm';
import { Dialog } from '@/shared/ui/Dialog/Dialog';
import type { Todo } from '@/store/todo/types';

interface TodoEditDialogProps {
    todo: Todo | null;
    onClose: () => void;
    onSaveTodo: (id: string, title: string) => void;
}

export const TodoEditDialog = ({
    todo,
    onClose,
    onSaveTodo
}: TodoEditDialogProps): ReactElement => {
    const { t } = useTranslation('todo');

    return (
        <Dialog
            visible={todo !== null}
            title={t('dialogs.edit.title')}
            description={t('dialogs.edit.description')}
            onClose={onClose}
        >
            <TodoForm
                initialTitle={todo?.title ?? ''}
                submitLabel={t('actions.saveSubmit')}
                titleInputTestID="todo-edit-form-title"
                submitTestID="todo-edit-form-submit"
                onCancel={onClose}
                onSubmit={(title) => {
                    if (!todo) {
                        return;
                    }

                    onSaveTodo(todo.id, title);
                    onClose();
                }}
            />
        </Dialog>
    );
};
