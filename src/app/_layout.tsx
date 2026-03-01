import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuth } from '../hooks/useAuth';
import { usePair } from '../hooks/usePair';
import { usePushNotifications } from '../hooks/usePushNotifications';

export default function RootLayout() {
    const { isAuthenticated, loading: authLoading } = useAuth();
    const { isPaired, fetchPair, loading: pairLoading } = usePair();
    usePushNotifications(); // Init push notifications

    const router = useRouter();
    const segments = useSegments();
    const [isNavigationReady, setIsNavigationReady] = useState(false);

    // Mark navigation as ready after first render
    useEffect(() => {
        setIsNavigationReady(true);
    }, []);

    // Once authenticated, fetch the user's pair info
    useEffect(() => {
        if (isAuthenticated) {
            fetchPair();
        }
    }, [isAuthenticated]);

    // Route based on auth + pair state — only after navigation is ready
    useEffect(() => {
        if (!isNavigationReady) return;
        if (authLoading) return;

        const inAuthGroup = segments[0] === 'auth';
        const inPairGroup = segments[0] === 'pair';

        if (!isAuthenticated) {
            // Not logged in — go to auth (unless already there)
            if (!inAuthGroup) {
                router.replace('/auth');
            }
        } else if (!isPaired && !pairLoading) {
            // Logged in but not paired — go to pair screen
            if (!inPairGroup) {
                router.replace('/pair');
            }
        } else if (isPaired) {
            // Fully paired — go to home
            if (inAuthGroup || inPairGroup) {
                router.replace('/');
            }
        }
    }, [isAuthenticated, isPaired, authLoading, pairLoading, isNavigationReady, segments]);

    // Show splash while checking auth
    if (authLoading || !isNavigationReady) {
        return (
            <SafeAreaProvider>
                <View style={styles.splash}>
                    <ActivityIndicator size="large" color="#FF4B72" />
                </View>
            </SafeAreaProvider>
        );
    }

    return (
        <SafeAreaProvider>
            <Slot />
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    splash: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
