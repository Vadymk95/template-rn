import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import { getTodoActionLabel } from '@/features/todo/constants';
import { IconButton } from '@/shared/ui/IconButton/IconButton';

interface TodoDeleteButtonProps {
    todoTitle: string;
    onPress: () => void;
}

export const TodoDeleteButton = ({ todoTitle, onPress }: TodoDeleteButtonProps): ReactElement => {
    const { t } = useTranslation('todo');

    return (
        <IconButton
            icon="trash-outline"
            variant="destructive"
            accessibilityLabel={getTodoActionLabel(todoTitle, t('actions.delete'))}
            onPress={onPress}
        />
    );
};
