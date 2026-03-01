import React, { useState } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { PAIR_CODE_LENGTH } from '../utils/constants';

interface PairCodeInputProps {
    value: string;
    onChangeText: (text: string) => void;
    editable?: boolean;
}

export function PairCodeInput({ value, onChangeText, editable = true }: PairCodeInputProps) {
    return (
        <View style={styles.container}>
            <TextInput
                style={[styles.input, !editable && styles.readOnly]}
                value={value}
                onChangeText={(text) => onChangeText(text.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                placeholder="ABC123"
                placeholderTextColor="#ccc"
                maxLength={PAIR_CODE_LENGTH}
                autoCapitalize="characters"
                editable={editable}
                selectTextOnFocus={!editable}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
    },
    input: {
        fontSize: 32,
        fontWeight: '800',
        letterSpacing: 8,
        textAlign: 'center',
        color: '#333',
        backgroundColor: '#F8F0FF',
        paddingHorizontal: 24,
        paddingVertical: 16,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: '#E0D0F0',
        minWidth: 240,
    },
    readOnly: {
        backgroundColor: '#F0F8FF',
        borderColor: '#D0E8FF',
    },
});
