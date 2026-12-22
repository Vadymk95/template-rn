import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import { getTodoActionLabel } from '@/features/todo/constants';
import { IconButton } from '@/shared/ui/IconButton/IconButton';

interface TodoToggleButtonProps {
    completed: boolean;
    todoTitle: string;
    onPress: () => void;
    testID?: string;
}

export const TodoToggleButton = ({
    completed,
    todoTitle,
    onPress,
    testID
}: TodoToggleButtonProps): ReactElement => {
    const { t } = useTranslation('todo');

    return (
        <IconButton
            icon={completed ? 'checkmark-circle' : 'ellipse-outline'}
            accessibilityLabel={getTodoActionLabel(
                todoTitle,
                t(completed ? 'actions.markActive' : 'actions.markComplete')
            )}
            aria-selected={completed}
            testID={testID}
            onPress={onPress}
        />
    );
};
