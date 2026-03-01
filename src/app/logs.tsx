import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { supabase } from '../utils/supabase';
import { Interaction } from '../types';

export default function LogsScreen() {
    const router = useRouter();
    const { userId, pair } = useAppStore();
    const [loading, setLoading] = useState(true);
    const [history, setHistory] = useState<Interaction[]>([]);

    // Stats
    const [sentThinking, setSentThinking] = useState(0);
    const [sentWater, setSentWater] = useState(0);
    const [receivedThinking, setReceivedThinking] = useState(0);
    const [receivedWater, setReceivedWater] = useState(0);

    useEffect(() => {
        async function fetchLogs() {
            if (!pair?.id || !userId) return;

            // Fetch all interactions for the pair to get full stats
            const { data, error } = await supabase
                .from('interactions')
                .select('*')
                .eq('pair_id', pair.id)
                .order('created_at', { ascending: false });

            if (data && !error) {
                setHistory(data as Interaction[]);

                // Calculate all-time stats
                let sT = 0,
                    sW = 0,
                    rT = 0,
                    rW = 0;
                data.forEach((item: Interaction) => {
                    const isMine = item.sender_id === userId;
                    if (isMine) {
                        if (item.type === 'thinking_of_you' || item.type === 'love' || item.type === 'sparkles') sT++;
                        if (item.type === 'hydration_reminder') sW++;
                    } else {
                        if (item.type === 'thinking_of_you' || item.type === 'love' || item.type === 'sparkles') rT++;
                        if (item.type === 'hydration_reminder') rW++;
                    }
                });
                setSentThinking(sT);
                setSentWater(sW);
                setReceivedThinking(rT);
                setReceivedWater(rW);
            }
            setLoading(false);
        }

        fetchLogs();
    }, [pair?.id, userId]);

    // Filter for only today's interactions, max 15
    const todayStr = new Date().toDateString();
    const recentHistory = history
        .filter((item) => new Date(item.created_at).toDateString() === todayStr)
        .slice(0, 15);

    return (
        <SafeAreaView style={styles.safe}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#2D3748" />
                </TouchableOpacity>
                <Text style={styles.title}>Interaction Logs</Text>
                <View style={{ width: 40 }} /> {/* Spacer to center title */}
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#FF4B72" />
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Stats Card */}
                    <View style={styles.statsCard}>
                        <Text style={styles.cardTitle}>All-Time Summary</Text>

                        <View style={styles.statsRow}>
                            <View style={[styles.statBox, { backgroundColor: '#FFF5F7' }]}>
                                <Text style={styles.statLabel}>You Sent</Text>
                                <Text style={styles.statDetail}>💕 {sentThinking} Loves</Text>
                                <Text style={styles.statDetail}>💧 {sentWater} Waters</Text>
                            </View>

                            <View style={[styles.statBox, { backgroundColor: '#F0F9FF' }]}>
                                <Text style={styles.statLabel}>Partner Sent</Text>
                                <Text style={styles.statDetail}>💕 {receivedThinking} Loves</Text>
                                <Text style={styles.statDetail}>💧 {receivedWater} Waters</Text>
                            </View>
                        </View>
                    </View>

                    {/* History List */}
                    <Text style={styles.historyLabel}>Recent History (Today, max 15)</Text>

                    {recentHistory.length === 0 ? (
                        <Text style={styles.emptyText}>No interactions today yet!</Text>
                    ) : (
                        recentHistory.map((item) => {
                            const isMine = item.sender_id === userId;

                            let icon = '🦆';
                            let actionText = 'interacted';
                            if (item.type === 'love') {
                                icon = '💕';
                                actionText = 'love';
                            } else if (item.type === 'sparkles' || item.type === 'thinking_of_you') {
                                icon = '✨';
                                actionText = 'sparkles';
                            } else if (item.type === 'hydration_reminder') {
                                icon = '💧';
                                actionText = 'water';
                            }

                            const text = isMine ? `You sent ${actionText}` : `Partner sent ${actionText}`;

                            const timeString = new Date(item.created_at).toLocaleString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                            });

                            return (
                                <View
                                    key={item.id}
                                    style={[
                                        styles.historyItem,
                                        isMine ? styles.mineItem : styles.partnerItem,
                                    ]}
                                >
                                    <Text style={styles.historyIcon}>{icon}</Text>
                                    <View style={styles.historyTextContainer}>
                                        <Text style={styles.historyText}>{text}</Text>
                                        <Text style={styles.historyTime}>{timeString}</Text>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </ScrollView>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#EDF2F7',
    },
    backBtn: {
        padding: 8,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#2D3748',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        padding: 24,
    },
    statsCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        marginBottom: 32,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#EDF2F7',
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#2D3748',
        marginBottom: 16,
        textAlign: 'center',
    },
    statsRow: {
        flexDirection: 'row',
        gap: 16,
    },
    statBox: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    statLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#4A5568',
        marginBottom: 8,
    },
    statDetail: {
        fontSize: 14,
        color: '#2D3748',
        marginTop: 4,
        fontWeight: '500',
    },
    historyLabel: {
        fontSize: 18,
        fontWeight: '700',
        color: '#2D3748',
        marginBottom: 16,
    },
    emptyText: {
        textAlign: 'center',
        color: '#A0AEC0',
        marginTop: 20,
    },
    historyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#EDF2F7',
    },
    mineItem: {
        backgroundColor: '#FAFAFA',
    },
    partnerItem: {
        backgroundColor: '#F0FFF4',
        borderColor: '#C6F6D5',
    },
    historyIcon: {
        fontSize: 24,
        marginRight: 16,
    },
    historyTextContainer: {
        flex: 1,
    },
    historyText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2D3748',
    },
    historyTime: {
        fontSize: 12,
        color: '#718096',
        marginTop: 4,
    },
});
