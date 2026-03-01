import React, { useState, useCallback, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    StatusBar,
    Alert,
    Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { DuckMascot, MOOD_BG_COLORS } from '../components/DuckMascot';
import { ActionButton } from '../components/ActionButton';
import { StreakBadge } from '../components/StreakBadge';
import { useInteractions } from '../hooks/useInteractions';
import { useAppStore } from '../store/useAppStore';
import { useAuth } from '../hooks/useAuth';
import type { DuckMood } from '../types';

export default function HomeScreen() {
    const router = useRouter();
    const { signOut } = useAuth();
    const { sendInteraction, isSending } = useInteractions();
    const { duckMood, streakCount, bothInteractedToday, pair } = useAppStore();

    const [lastAction, setLastAction] = useState<string | null>(null);
    const [showSettings, setShowSettings] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;

    const showFeedback = useCallback(
        (message: string) => {
            setLastAction(message);
            Animated.sequence([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.delay(2000),
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 500,
                    useNativeDriver: true,
                }),
            ]).start(() => setLastAction(null));
        },
        [fadeAnim],
    );

    // Watch for new incoming interactions from the partner
    React.useEffect(() => {
        const { recentInteractions, userId } = useAppStore.getState();
        if (recentInteractions.length > 0) {
            const latest = recentInteractions[0];
            // If the latest interaction isn't ours, and it just happened (within 10 seconds), show a toast!
            if (latest.sender_id !== userId) {
                const isNew = new Date().getTime() - new Date(latest.created_at || Date.now()).getTime() < 10000;
                if (isNew) {
                    let msg = '🐥 Your partner interacted with you!';
                    if (latest.type === 'love') msg = '💕 Your partner is thinking of you!';
                    if (latest.type === 'sparkles') msg = '✨ Your partner sent sparkles!';
                    if (latest.type === 'hydration_reminder') msg = '💧 Drink some water! - Partner';
                    showFeedback(msg);
                }
            }
        }
    }, [useAppStore.getState().recentInteractions[0]?.id]);

    async function handleSendLove() {
        const success = await sendInteraction('love');
        if (success) showFeedback('💕 Sent love to your partner!');
    }

    async function handleSparkle() {
        const success = await sendInteraction('sparkles');
        if (success) showFeedback('✨ Sparkles sent!');
    }

    async function handleHydrate() {
        const success = await sendInteraction('hydration_reminder');
        if (success) showFeedback('💧 Hydration reminder sent!');
    }

    function handleSettings() {
        setShowSettings(true);
    }

    const currentBgColor = MOOD_BG_COLORS[duckMood] || '#FFFFFF';

    return (
        <SafeAreaView style={[styles.safe, { backgroundColor: currentBgColor }]}>
            <StatusBar barStyle="dark-content" backgroundColor={currentBgColor} />
            <View style={styles.container}>
                {/* Top bar */}
                <View style={styles.topBar}>
                    <StreakBadge count={streakCount} isActiveToday={bothInteractedToday} />
                    <TouchableOpacity style={styles.settingsButton} onPress={handleSettings}>
                        <Ionicons name="settings-sharp" size={24} color="#2D3748" />
                    </TouchableOpacity>
                </View>

                {/* Duck mascot */}
                <View style={styles.mascotSection}>
                    <DuckMascot mood={duckMood} lastSeenText={pair ? 'Connected' : undefined} />
                </View>

                {/* Feedback message */}
                {lastAction && (
                    <Animated.View style={[styles.feedbackContainer, { opacity: fadeAnim }]}>
                        <Text style={styles.feedbackText}>{lastAction}</Text>
                    </Animated.View>
                )}

                {/* Action buttons */}
                <View style={styles.actionsSection}>
                    <ActionButton
                        iconName="sparkles"
                        iconFamily="Ionicons"
                        color="#FF4B72"
                        onPress={handleSparkle}
                        disabled={isSending}
                    />
                    <ActionButton
                        iconName="heart"
                        iconFamily="Ionicons"
                        color="#FF4B72"
                        onPress={handleSendLove}
                        disabled={isSending}
                        primary
                    />
                    <ActionButton
                        iconName="water"
                        iconFamily="Ionicons"
                        color="#4299E1"
                        onPress={handleHydrate}
                        disabled={isSending}
                    />
                </View>

                {/* Settings Modal */}
                <Modal
                    visible={showSettings}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setShowSettings(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>Settings</Text>

                            <TouchableOpacity
                                style={styles.modalOption}
                                onPress={() => {
                                    setShowSettings(false);
                                    router.push('/logs');
                                }}
                            >
                                <Ionicons name="list-outline" size={24} color="#2D3748" />
                                <Text style={styles.modalOptionText}>View Logs</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.modalOption, styles.modalOptionDestructive]}
                                onPress={() => {
                                    setShowSettings(false);
                                    signOut();
                                }}
                            >
                                <Ionicons name="log-out-outline" size={24} color="#E53E3E" />
                                <Text style={[styles.modalOptionText, { color: '#E53E3E' }]}>Logout</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.modalCancel}
                                onPress={() => setShowSettings(false)}
                            >
                                <Text style={styles.modalCancelText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    container: {
        flex: 1,
        paddingHorizontal: 24,
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 8,
        paddingBottom: 12,
    },
    settingsButton: {
        padding: 8,
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
    },
    mascotSection: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    feedbackContainer: {
        position: 'absolute',
        top: '40%',
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 10,
    },
    feedbackText: {
        backgroundColor: '#2D3748',
        color: '#fff',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 24,
        fontSize: 16,
        fontWeight: '700',
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 4,
    },
    actionsSection: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 24,
        paddingBottom: 48,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: '#FFFFFF',
        width: '80%',
        borderRadius: 16,
        padding: 24,
        alignItems: 'stretch',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#2D3748',
        marginBottom: 20,
        textAlign: 'center',
    },
    modalOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#EDF2F7',
    },
    modalOptionDestructive: {
        borderBottomWidth: 0,
    },
    modalOptionText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2D3748',
        marginLeft: 12,
    },
    modalCancel: {
        marginTop: 16,
        paddingVertical: 12,
        backgroundColor: '#EDF2F7',
        borderRadius: 12,
        alignItems: 'center',
    },
    modalCancelText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#4A5568',
    },
});
