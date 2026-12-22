import { useShallow } from 'zustand/react/shallow';

import { filterTodos, useTodoStore } from '@/store/todo/todoStore';
import type { Todo, TodoFilter, TodoState } from '@/store/todo/types';

/** The shape widgets read: they may not import the store layer, so the type comes through here. */
export type TodoItemModel = Todo;

interface TodoSummary {
    total: number;
    active: number;
    completed: number;
}

interface TodoWorkspaceState {
    todos: Todo[];
    visibleTodos: Todo[];
    filter: TodoFilter;
    summary: TodoSummary;
    createTodo: TodoState['createTodo'];
    updateTodo: TodoState['updateTodo'];
    toggleTodo: TodoState['toggleTodo'];
    deleteTodo: TodoState['deleteTodo'];
    setFilter: TodoState['setFilter'];
}

// The React Compiler memoises the derivations below, so there is no manual `useMemo`; `useShallow`
// keeps the destructured store slice referentially stable.
export const useTodoWorkspace = (): TodoWorkspaceState => {
    const { todos, filter, createTodo, updateTodo, toggleTodo, deleteTodo, setFilter } =
        useTodoStore(
            useShallow((state) => ({
                todos: state.todos,
                filter: state.filter,
                createTodo: state.createTodo,
                updateTodo: state.updateTodo,
                toggleTodo: state.toggleTodo,
                deleteTodo: state.deleteTodo,
                setFilter: state.setFilter
            }))
        );

    const visibleTodos = filterTodos(todos, filter);
    const completed = todos.filter((todo) => todo.completed).length;
    const summary: TodoSummary = {
        total: todos.length,
        active: todos.length - completed,
        completed
    };

    return {
        todos,
        visibleTodos,
        filter,
        summary,
        createTodo,
        updateTodo,
        toggleTodo,
        deleteTodo,
        setFilter
    };
};
