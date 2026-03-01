import React from 'react';
import { View, Text, StyleSheet, Image, ImageSourcePropType } from 'react-native';
import { DuckMood } from '../types';

// Duck mascot images — paths relative to project root
const duckLove = require('../../assets/images/duck-love.png');
const duckHappy = require('../../assets/images/duck-happy.png');
const duckNeutral = require('../../assets/images/duck-neutral.png');
const duckSad = require('../../assets/images/duck-sad.png');
const duckSparkles = require('../../assets/images/duck-sparkles.png');
const duckWater = require('../../assets/images/duck-water.png');

const MOOD_IMAGES: Record<DuckMood, ImageSourcePropType> = {
    love: duckLove,
    happy: duckHappy,
    neutral: duckNeutral,
    sad: duckSad,
    sparkles: duckSparkles,
    water: duckWater,
};

export const MOOD_BG_COLORS: Record<DuckMood, string> = {
    love: '#FFE4E8', // Light pink
    happy: '#E6F0FA', // Light blue
    neutral: '#FFF3E0', // Pale yellow
    sad: '#FFFFFF', // Clean white
    sparkles: '#E9D8FD', // Light purple
    water: '#E6FFFA', // Light cyan
};

const MOOD_CONFIG: Record<DuckMood, { label: string; sublabel: string }> = {
    love: { label: 'Ducky is feeling loved!', sublabel: 'Just received love 💕' },
    happy: { label: 'Ducky is thinking about you', sublabel: '' },
    neutral: { label: 'Ducky is waiting...', sublabel: '' },
    sad: { label: 'Ducky misses you', sublabel: 'No signals today 😢' },
    sparkles: { label: 'Ducky is magical!', sublabel: 'Just received sparkles ✨' },
    water: { label: 'Ducky is hydrated!', sublabel: 'Just received water 💧' },
};

interface DuckMascotProps {
    mood: DuckMood;
    lastSeenText?: string;
}

export function DuckMascot({ mood, lastSeenText }: DuckMascotProps) {
    const config = MOOD_CONFIG[mood];

    return (
        <View style={styles.container}>
            <View style={styles.imageCard}>
                <Image
                    source={MOOD_IMAGES[mood]}
                    style={styles.duckImage}
                    resizeMode="contain"
                />
            </View>
            <Text style={styles.moodLabel}>{config.label}</Text>
            {lastSeenText ? (
                <Text style={styles.lastSeen}>{lastSeenText}</Text>
            ) : config.sublabel ? (
                <Text style={styles.lastSeen}>{config.sublabel}</Text>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    imageCard: {
        width: 240,
        height: 240,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    duckImage: {
        width: 240,
        height: 240,
    },
    moodLabel: {
        fontSize: 22,
        fontWeight: '800',
        color: '#2D3748',
        textAlign: 'center',
    },
    lastSeen: {
        marginTop: 6,
        fontSize: 14,
        fontWeight: '500',
        color: '#718096',
        textAlign: 'center',
    },
});
