import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/shared/ui/EmptyState/EmptyState';

interface TodoEmptyStateProps {
    isFiltered: boolean;
    onCreateTodo: () => void;
}

export const TodoEmptyState = ({ isFiltered, onCreateTodo }: TodoEmptyStateProps): ReactElement => {
    const { t } = useTranslation('todo');

    return (
        <EmptyState
            title={isFiltered ? t('list.emptyFilteredTitle') : t('list.emptyAllTitle')}
            description={
                isFiltered ? t('list.emptyFilteredDescription') : t('list.emptyAllDescription')
            }
            actionLabel={t('actions.create')}
            onActionPress={onCreateTodo}
            icon={isFiltered ? 'filter-outline' : 'checkbox-outline'}
        />
    );
};
