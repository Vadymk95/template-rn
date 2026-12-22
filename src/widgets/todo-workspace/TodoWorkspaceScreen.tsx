import { useState, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { TODO_ALL_FILTER_ID } from '@/features/todo/constants';
import { TodoCreateDialog } from '@/features/todo/TodoCreateDialog';
import { TodoEditDialog } from '@/features/todo/TodoEditDialog';
import { TodoFilterBar } from '@/features/todo/TodoFilterBar';
import { type TodoItemModel, useTodoWorkspace } from '@/features/todo/useTodoWorkspace';
import { SPACING_TOKENS } from '@/shared/lib/theme/tokens';
import { Screen } from '@/shared/ui/Screen/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader/ScreenHeader';
import { TodoList } from '@/widgets/todo-workspace/TodoList';
import { TodoSummaryCards } from '@/widgets/todo-workspace/TodoSummaryCards';

export const TodoWorkspaceScreen = (): ReactElement => {
    const [isCreateDialogVisible, setIsCreateDialogVisible] = useState(false);
    const [editingTodo, setEditingTodo] = useState<TodoItemModel | null>(null);
    const { t: tHome } = useTranslation('home');
    const { t } = useTranslation('todo');
    const {
        visibleTodos,
        filter,
        summary,
        createTodo,
        updateTodo,
        toggleTodo,
        deleteTodo,
        setFilter
    } = useTodoWorkspace();

    const homeSubtitle = tHome('subtitle').trim();

    return (
        <Screen scrollable>
            <View style={{ gap: SPACING_TOKENS['2xl'] }}>
                <View style={{ gap: SPACING_TOKENS.xl }}>
                    <ScreenHeader
                        title={tHome('title')}
                        {...(homeSubtitle.length > 0 ? { subtitle: homeSubtitle } : {})}
                        actionLabel={t('actions.create')}
                        onActionPress={() => {
                            setIsCreateDialogVisible(true);
                        }}
                    />
                    <TodoSummaryCards
                        total={summary.total}
                        active={summary.active}
                        completed={summary.completed}
                    />
                </View>
                <View style={{ gap: SPACING_TOKENS.lg }}>
                    <TodoFilterBar selectedFilter={filter} onSelectFilter={setFilter} />
                    <TodoList
                        todos={visibleTodos}
                        isFiltered={filter !== TODO_ALL_FILTER_ID}
                        onCreateTodo={() => {
                            setIsCreateDialogVisible(true);
                        }}
                        onEditTodo={setEditingTodo}
                        onToggleTodo={toggleTodo}
                        onDeleteTodo={deleteTodo}
                    />
                </View>
            </View>
            <TodoCreateDialog
                visible={isCreateDialogVisible}
                onClose={() => {
                    setIsCreateDialogVisible(false);
                }}
                onCreateTodo={createTodo}
            />
            <TodoEditDialog
                todo={editingTodo}
                onClose={() => {
                    setEditingTodo(null);
                }}
                onSaveTodo={updateTodo}
            />
        </Screen>
    );
};
