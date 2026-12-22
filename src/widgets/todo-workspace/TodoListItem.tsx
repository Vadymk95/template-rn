import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

import { getTodoActionLabel } from '@/features/todo/constants';
import { TodoDeleteButton } from '@/features/todo/TodoDeleteButton';
import { TodoToggleButton } from '@/features/todo/TodoToggleButton';
import type { TodoItemModel } from '@/features/todo/useTodoWorkspace';
import { SPACING_TOKENS, TYPOGRAPHY_TOKENS } from '@/shared/lib/theme/tokens';
import { Button } from '@/shared/ui/Button/Button';
import { Card } from '@/shared/ui/Card/Card';

/** A summary row shows two lines of title; the rest is ellipsised. */
const TODO_TITLE_MAX_LINES = 2;

interface TodoListItemProps {
    todo: TodoItemModel;
    onEditTodo: (todo: TodoItemModel) => void;
    onToggleTodo: (id: string) => void;
    onDeleteTodo: (id: string) => void;
}

export const TodoListItem = ({
    todo,
    onEditTodo,
    onToggleTodo,
    onDeleteTodo
}: TodoListItemProps): ReactElement => {
    const { t } = useTranslation('todo');

    return (
        <Card
            testID={`todo-item-${todo.id}`}
            style={{
                gap: SPACING_TOKENS.md
            }}
        >
            <View
                className="flex-row items-start"
                style={{
                    gap: SPACING_TOKENS.md
                }}
            >
                <TodoToggleButton
                    completed={todo.completed}
                    todoTitle={todo.title}
                    testID={`todo-toggle-${todo.id}`}
                    onPress={() => {
                        onToggleTodo(todo.id);
                    }}
                />
                <View
                    className="flex-1"
                    style={{
                        gap: SPACING_TOKENS.xs
                    }}
                >
                    <Text
                        className={[
                            TYPOGRAPHY_TOKENS.sectionTitle,
                            todo.completed
                                ? 'text-muted-foreground line-through'
                                : 'text-foreground'
                        ].join(' ')}
                        // Capped: a long or unbroken title must not push the following rows off screen.
                        numberOfLines={TODO_TITLE_MAX_LINES}
                        ellipsizeMode="tail"
                    >
                        {todo.title}
                    </Text>
                    <Text className={TYPOGRAPHY_TOKENS.caption}>
                        {todo.completed ? t('status.completed') : t('status.active')}
                    </Text>
                </View>
                <TodoDeleteButton
                    todoTitle={todo.title}
                    onPress={() => {
                        onDeleteTodo(todo.id);
                    }}
                />
            </View>
            <View
                className="flex-row justify-end"
                style={{
                    gap: SPACING_TOKENS.sm
                }}
            >
                <Button
                    label={t('actions.edit')}
                    variant="secondary"
                    size="sm"
                    accessibilityLabel={getTodoActionLabel(todo.title, t('actions.edit'))}
                    onPress={() => {
                        onEditTodo(todo);
                    }}
                />
            </View>
        </Card>
    );
};
