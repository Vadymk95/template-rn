import { TODO_FILTERS } from '@/store/todo/constants';

export const TODO_ALL_FILTER_ID = TODO_FILTERS.all;

/** "{action}: {object}": a separator with no word in it, so no locale inherits an English "for". */
export const getTodoActionLabel = (todoTitle: string, actionLabel: string): string =>
    `${actionLabel}: ${todoTitle}`;

export const TODO_FILTER_OPTIONS = [
    {
        id: TODO_FILTERS.all,
        labelKey: 'filters.all'
    },
    {
        id: TODO_FILTERS.active,
        labelKey: 'filters.active'
    },
    {
        id: TODO_FILTERS.completed,
        labelKey: 'filters.completed'
    }
] as const;
