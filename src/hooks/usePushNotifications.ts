import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { supabase } from '../utils/supabase';
import { useAppStore } from '../store/useAppStore';
import type { EventSubscription } from 'expo-modules-core';

// Configure how notifications behave when app is in foreground
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

/**
 * Registers push token and handles notification listeners.
 */
export function usePushNotifications() {
    const { userId } = useAppStore();
    const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
    const notificationListener = useRef<EventSubscription | null>(null);
    const responseListener = useRef<EventSubscription | null>(null);

    useEffect(() => {
        if (!userId) return;

        registerForPushNotifications().then((token) => {
            if (token) {
                setExpoPushToken(token);
                savePushToken(token);
            }
        });

        // Listen for notifications when app is in foreground
        notificationListener.current = Notifications.addNotificationReceivedListener(
            (notification) => {
                // Notification received while app is open — UI already updates via Realtime
                console.log('Notification received:', notification);
            }
        );

        // Listen for when user taps on notification
        responseListener.current = Notifications.addNotificationResponseReceivedListener(
            (response) => {
                // User tapped the notification — app opens to home screen by default
                console.log('Notification response:', response);
            }
        );

        return () => {
            notificationListener.current?.remove();
            responseListener.current?.remove();
        };
    }, [userId]);

    async function registerForPushNotifications(): Promise<string | null> {
        try {
            // Expo Go SDK 53+ removed Android push notification support.
            // If we are in Expo Go on Android, gracefully skip registration to avoid red screen.
            if (Platform.OS === 'android' && Constants.appOwnership === 'expo') {
                console.log('Push notifications are not supported in Expo Go on Android (SDK 53+).');
                return null;
            }

            const { status: existingStatus } = await Notifications.getPermissionsAsync();
            let finalStatus = existingStatus;

            if (existingStatus !== 'granted') {
                const { status } = await Notifications.requestPermissionsAsync();
                finalStatus = status;
            }

            if (finalStatus !== 'granted') {
                console.log('Push notification permissions not granted');
                return null;
            }

            // Get the projectId. If not found, use a fallback to prevent crashing.
            const projectId =
                Constants.expoConfig?.extra?.eas?.projectId ||
                Constants.easConfig?.projectId;

            if (!projectId) {
                console.log('No EAS projectId found. Skipping push registration in dev.');
                return null;
            }

            const tokenData = await Notifications.getExpoPushTokenAsync({
                projectId,
            });
            return tokenData.data;
        } catch (err: any) {
            console.log('Failed to get push token (expected in Expo Go):', err.message);
            return null;
        }
    }

    async function savePushToken(token: string) {
        if (!userId) return;

        try {
            await supabase.from('device_tokens').upsert(
                {
                    user_id: userId,
                    expo_push_token: token,
                    platform: Platform.OS as 'ios' | 'android',
                    updated_at: new Date().toISOString(),
                },
                { onConflict: 'user_id' }
            );
        } catch (err) {
            console.error('Failed to save push token:', err);
        }
    }

    return { expoPushToken };
}
