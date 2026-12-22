import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { ColorValue } from 'react-native';

interface TabIconProps {
    color: ColorValue;
    size: number;
}

// React Navigation hands the tab tint over as a string; ColorValue also admits a number and null,
// which the icon component does not take.
const toIconColor = (color: ColorValue): string | undefined =>
    typeof color === 'string' ? color : undefined;

const StartTabIcon = ({ color, size }: TabIconProps): ReactElement => (
    <Ionicons name="home-outline" color={toIconColor(color)} size={size} />
);

const TasksTabIcon = ({ color, size }: TabIconProps): ReactElement => (
    <Ionicons name="checkbox-outline" color={toIconColor(color)} size={size} />
);

const SettingsTabIcon = ({ color, size }: TabIconProps): ReactElement => (
    <Ionicons name="settings-outline" color={toIconColor(color)} size={size} />
);

const TabsLayout = (): ReactElement => {
    const { t } = useTranslation('common');

    return (
        <Tabs>
            <Tabs.Screen
                name="index"
                options={{
                    title: t('tabs.startTitle'),
                    tabBarIcon: StartTabIcon
                }}
            />
            <Tabs.Screen
                name="tasks"
                options={{
                    title: t('tabs.tasksTitle'),
                    tabBarIcon: TasksTabIcon
                }}
            />
            <Tabs.Screen
                name="settings"
                options={{
                    title: t('tabs.settingsTitle'),
                    tabBarIcon: SettingsTabIcon
                }}
            />
        </Tabs>
    );
};

export default TabsLayout;
