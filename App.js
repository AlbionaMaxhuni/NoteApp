// App.js
import 'react-native-gesture-handler'; // <--- E RËNDËSISHME: Kjo duhet të jetë rreshti i parë
import React, { useEffect } from 'react';
import { StatusBar, Platform } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import { GestureHandlerRootView } from 'react-native-gesture-handler'; // <--- Importi i domosdoshëm

import HomeScreen from './src/screens/HomeScreen';
import CreateNote from './src/screens/CreateNote';
import EditNote from './src/screens/EditNote';
import TrashScreen from './src/screens/TrashScreen';
import BiometricAuth from './src/components/BiometricAuth';

import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { cleanupTrash } from './src/storage/notesStorage';
import { colors } from './src/theme/colors';

// Konfigurimi i Njoftimeve
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const Stack = createNativeStackNavigator();

function AppNavigator() {
    const { isDark } = useTheme();
    const themeColors = isDark ? colors.dark : colors.light;
    const baseTheme = isDark ? DarkTheme : DefaultTheme;

    const currentTheme = {
        ...baseTheme,
        colors: {
            ...baseTheme.colors,
            ...themeColors,
            card: themeColors.card,
            border: themeColors.border,
            text: themeColors.text,
            primary: themeColors.primary,
            notification: themeColors.danger,
        },
    };

    return (
        <NavigationContainer theme={currentTheme}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="Home" component={HomeScreen} />
                <Stack.Screen name="CreateNote" component={CreateNote} options={{ presentation: 'modal' }} />
                <Stack.Screen name="EditNote" component={EditNote} options={{ presentation: 'modal' }} />
                <Stack.Screen name="Trash" component={TrashScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
}

export default function App() {
    useEffect(() => {
        cleanupTrash().catch(() => {});
        (async () => {
            if (Platform.OS !== 'web') {
                await Notifications.requestPermissionsAsync();
            }
        })();
    }, []);

    return (
        // <--- KJO ËSHTË ZGJIDHJA: I gjithë aplikacioni duhet të jetë brenda kësaj
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaProvider>
                <ThemeProvider>
                    <BiometricAuth>
                        <AppNavigator />
                    </BiometricAuth>
                </ThemeProvider>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}