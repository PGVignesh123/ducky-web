import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface StreakBadgeProps {
    count: number;
    isActiveToday: boolean;
}

export function StreakBadge({ count, isActiveToday }: StreakBadgeProps) {
    if (count === 0) return null;

    return (
        <View style={[styles.badge, isActiveToday && styles.activeBadge]}>
            <Text style={styles.fire}>🔥</Text>
            <Text style={[styles.count, isActiveToday && styles.activeCount]}>{count}</Text>
            <Text style={styles.label}>day streak</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF0E5',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 6,
    },
    activeBadge: {
        backgroundColor: '#FFF0E5',
    },
    fire: {
        fontSize: 14,
    },
    count: {
        fontSize: 13,
        fontWeight: '700',
        color: '#E85D04',
    },
    activeCount: {
        color: '#E85D04',
    },
    label: {
        fontSize: 13,
        color: '#E85D04',
        fontWeight: '700',
    },
});
