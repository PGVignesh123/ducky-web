import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePair } from '../hooks/usePair';
import { PairCodeInput } from '../components/PairCodeInput';

export default function PairScreen() {
    const { pair, loading, error, isWaitingForPartner, createPair, joinPair, fetchPair } = usePair();
    const [mode, setMode] = useState<'choose' | 'create' | 'join'>('choose');
    const [joinCode, setJoinCode] = useState('');
    const [pairCode, setPairCode] = useState<string | null>(null);

    useEffect(() => {
        fetchPair();
    }, []);

    // If already created a pair and waiting, show the code
    useEffect(() => {
        if (isWaitingForPartner && pair?.pair_code) {
            setPairCode(pair.pair_code);
            setMode('create');
        }
    }, [isWaitingForPartner, pair?.pair_code]);

    async function handleCreate() {
        const code = await createPair();
        if (code) {
            setPairCode(code);
            setMode('create');
        }
    }

    async function handleJoin() {
        await joinPair(joinCode);
    }

    async function handleShare() {
        if (pairCode) {
            await Share.share({
                message: `Join me on Ducky! 🐥 Use my pair code: ${pairCode}`,
            });
        }
    }

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.duck}>🐥🍓</Text>
                    <Text style={styles.title}>Connect with your person</Text>
                </View>

                {loading ? (
                    <ActivityIndicator size="large" color="#FF8FAB" />
                ) : mode === 'choose' ? (
                    /* Choose mode */
                    <View style={styles.choices}>
                        <TouchableOpacity style={styles.choiceButton} onPress={handleCreate}>
                            <Text style={styles.choiceEmoji}>✨</Text>
                            <Text style={styles.choiceTitle}>Create a pair</Text>
                            <Text style={styles.choiceDesc}>Get a code to share with your partner</Text>
                        </TouchableOpacity>

                        <Text style={styles.or}>or</Text>

                        <TouchableOpacity
                            style={[styles.choiceButton, styles.joinButton]}
                            onPress={() => setMode('join')}
                        >
                            <Text style={styles.choiceEmoji}>🔗</Text>
                            <Text style={styles.choiceTitle}>Join a pair</Text>
                            <Text style={styles.choiceDesc}>Enter your partner's code</Text>
                        </TouchableOpacity>
                    </View>
                ) : mode === 'create' ? (
                    /* Show pair code */
                    <View style={styles.codeSection}>
                        <Text style={styles.codeLabel}>Share this code with your partner:</Text>
                        <PairCodeInput value={pairCode || ''} onChangeText={() => { }} editable={false} />
                        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
                            <Text style={styles.shareText}>📤  Share Code</Text>
                        </TouchableOpacity>
                        <Text style={styles.waitingText}>Waiting for partner to join...</Text>
                        <ActivityIndicator color="#FF8FAB" style={{ marginTop: 8 }} />
                    </View>
                ) : (
                    /* Join pair */
                    <View style={styles.codeSection}>
                        <Text style={styles.codeLabel}>Enter your partner's code:</Text>
                        <PairCodeInput value={joinCode} onChangeText={setJoinCode} />
                        <TouchableOpacity
                            style={[styles.button, joinCode.length < 6 && styles.buttonDisabled]}
                            onPress={handleJoin}
                            disabled={joinCode.length < 6 || loading}
                        >
                            <Text style={styles.buttonText}>Join Pair 🐥</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.backButton} onPress={() => setMode('choose')}>
                            <Text style={styles.backText}>← Go back</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {error && <Text style={styles.error}>{error}</Text>}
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
        justifyContent: 'center',
        paddingHorizontal: 32,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    duck: {
        fontSize: 48,
        marginBottom: 12,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        color: '#2D3748',
        textAlign: 'center',
    },
    choices: {
        gap: 12,
        alignItems: 'center',
    },
    choiceButton: {
        backgroundColor: '#fff',
        borderRadius: 18,
        padding: 24,
        width: '100%',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: '#FFD0DC',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    joinButton: {
        borderColor: '#D0E8FF',
    },
    choiceEmoji: {
        fontSize: 32,
        marginBottom: 8,
    },
    choiceTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#2D3748',
        marginBottom: 4,
    },
    choiceDesc: {
        fontSize: 14,
        color: '#999',
    },
    or: {
        fontSize: 16,
        color: '#ccc',
        fontWeight: '600',
    },
    codeSection: {
        alignItems: 'center',
        gap: 20,
    },
    codeLabel: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
    },
    shareButton: {
        backgroundColor: '#F0E6FF',
        paddingHorizontal: 28,
        paddingVertical: 14,
        borderRadius: 14,
    },
    shareText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#7B1FA2',
    },
    waitingText: {
        fontSize: 14,
        color: '#999',
        marginTop: 8,
    },
    button: {
        backgroundColor: '#FF4B72',
        borderRadius: 14,
        paddingVertical: 16,
        paddingHorizontal: 32,
        alignItems: 'center',
        width: '100%',
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    buttonText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: '700',
    },
    backButton: {
        paddingVertical: 8,
    },
    backText: {
        color: '#FF4B72',
        fontSize: 14,
        fontWeight: '500',
    },
    error: {
        color: '#E53935',
        textAlign: 'center',
        marginTop: 16,
        fontSize: 14,
    },
});
