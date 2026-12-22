import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import { TodoForm } from '@/features/todo/TodoForm';
import { Dialog } from '@/shared/ui/Dialog/Dialog';

interface TodoCreateDialogProps {
    visible: boolean;
    onClose: () => void;
    onCreateTodo: (title: string) => void;
}

export const TodoCreateDialog = ({
    visible,
    onClose,
    onCreateTodo
}: TodoCreateDialogProps): ReactElement => {
    const { t } = useTranslation('todo');

    return (
        <Dialog
            visible={visible}
            title={t('dialogs.create.title')}
            description={t('dialogs.create.description')}
            onClose={onClose}
        >
            <TodoForm
                key={visible ? 'todo-create-form-open' : 'todo-create-form-closed'}
                initialTitle=""
                submitLabel={t('actions.createSubmit')}
                onCancel={onClose}
                onSubmit={(title) => {
                    onCreateTodo(title);
                    onClose();
                }}
            />
        </Dialog>
    );
};
