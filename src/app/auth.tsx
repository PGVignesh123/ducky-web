import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Image,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../utils/supabase';

export default function AuthScreen() {
    const { signUp, signIn, error, setError } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(true);
    const [sending, setSending] = useState(false);
    const [confirmMsg, setConfirmMsg] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);

    async function handleForgotPassword() {
        if (!email.trim()) {
            Alert.alert('Email Required', 'Please enter your email address first.');
            return;
        }
        setSending(true);
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
        setSending(false);
        if (error) {
            Alert.alert('Error', error.message);
        } else {
            Alert.alert('Check Info', 'If this email is registered, you will receive a password reset link.');
        }
    }

    async function handleSubmit() {
        if (!email.trim() || !password.trim()) return;
        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }
        setSending(true);
        setConfirmMsg(null);

        if (isSignUp) {
            const result = await signUp(email.trim(), password);
            if (result.success && result.needsConfirmation) {
                setConfirmMsg('Check your email to confirm your account, then sign in!');
            }
        } else {
            await signIn(email.trim(), password);
        }
        setSending(false);
    }

    const isValid = email.trim().length > 0 && password.length >= 6;

    return (
        <SafeAreaView style={styles.safe}>
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                {/* Header */}
                <View style={styles.header}>
                    <Image
                        source={require('../../assets/images/duck-happy.png')}
                        style={styles.mascotImage}
                        resizeMode="contain"
                    />
                    <Text style={styles.title}>Ducky</Text>
                    <Text style={styles.subtitle}>Your cozy connection app</Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    <Text style={styles.formLabel}>
                        {isSignUp ? 'Create your account' : 'Welcome back!'}
                    </Text>
                    <TextInput
                        style={styles.textInput}
                        value={email}
                        onChangeText={setEmail}
                        placeholder="your@email.com"
                        placeholderTextColor="#A0AEC0"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                    <View style={styles.passwordContainer}>
                        <TextInput
                            style={styles.passwordInput}
                            value={password}
                            onChangeText={setPassword}
                            placeholder="Password (6+ chars)"
                            placeholderTextColor="#A0AEC0"
                            secureTextEntry={!showPassword}
                            autoCapitalize="none"
                        />
                        <TouchableOpacity
                            style={styles.eyeButton}
                            onPress={() => setShowPassword(!showPassword)}
                        >
                            <Ionicons
                                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                size={24}
                                color="#A0AEC0"
                            />
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity
                        style={[styles.button, !isValid && styles.buttonDisabled]}
                        onPress={handleSubmit}
                        disabled={sending || !isValid}
                    >
                        {sending ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.buttonText}>
                                {isSignUp ? 'Sign Up 🐥' : 'Sign In 💛'}
                            </Text>
                        )}
                    </TouchableOpacity>

                    {/* Toggle sign in / sign up */}
                    <TouchableOpacity
                        style={styles.toggleButton}
                        onPress={() => {
                            setIsSignUp(!isSignUp);
                            setError(null);
                            setConfirmMsg(null);
                        }}
                    >
                        <Text style={styles.toggleText}>
                            {isSignUp
                                ? 'Already have an account? Sign In'
                                : "Don't have an account? Sign Up"}
                        </Text>
                    </TouchableOpacity>

                    {/* Forgot Password */}
                    {!isSignUp && (
                        <TouchableOpacity style={styles.forgotPasswordButton} onPress={handleForgotPassword}>
                            <Text style={styles.forgotPasswordText}>Forgot password?</Text>
                        </TouchableOpacity>
                    )}

                    {/* Confirmation message */}
                    {confirmMsg && (
                        <View style={styles.confirmBox}>
                            <Text style={styles.confirmText}>{confirmMsg}</Text>
                        </View>
                    )}

                    {/* Error */}
                    {error && <Text style={styles.error}>{error}</Text>}
                </View>
            </KeyboardAvoidingView>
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
    mascotImage: {
        width: 100,
        height: 100,
        marginBottom: 8,
    },
    title: {
        fontSize: 36,
        fontWeight: '800',
        color: '#2D3748',
        letterSpacing: 1,
    },
    subtitle: {
        fontSize: 16,
        color: '#718096',
        marginTop: 4,
    },
    form: {
        gap: 14,
    },
    formLabel: {
        fontSize: 18,
        fontWeight: '600',
        color: '#2D3748',
        textAlign: 'center',
        marginBottom: 4,
    },
    textInput: {
        backgroundColor: '#F7FAFC',
        borderRadius: 14,
        paddingHorizontal: 20,
        paddingVertical: 16,
        fontSize: 16,
        color: '#2D3748',
        borderWidth: 1.5,
        borderColor: '#E2E8F0',
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F7FAFC',
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: '#E2E8F0',
    },
    passwordInput: {
        flex: 1,
        paddingHorizontal: 20,
        paddingVertical: 16,
        fontSize: 16,
        color: '#2D3748',
    },
    eyeButton: {
        padding: 16,
    },
    button: {
        backgroundColor: '#FF4B72',
        borderRadius: 14,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 4,
        shadowColor: '#FF4B72',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    buttonText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: '700',
    },
    toggleButton: {
        alignItems: 'center',
        paddingVertical: 8,
    },
    toggleText: {
        color: '#FF4B72',
        fontSize: 14,
        fontWeight: '500',
    },
    forgotPasswordButton: {
        alignItems: 'center',
        marginTop: 4,
    },
    forgotPasswordText: {
        color: '#718096',
        fontSize: 14,
    },
    confirmBox: {
        backgroundColor: '#F0FFF4',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#C6F6D5',
    },
    confirmText: {
        color: '#276749',
        fontSize: 14,
        textAlign: 'center',
        fontWeight: '500',
    },
    error: {
        color: '#E53935',
        textAlign: 'center',
        fontSize: 14,
        marginTop: 4,
    },
});
