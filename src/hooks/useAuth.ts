import { useEffect, useState } from 'react';
import { supabase } from '../utils/supabase';
import { useAppStore } from '../store/useAppStore';

/**
 * Handles auth state: checks session on mount, provides sign in/up/out.
 * Uses email + password (not OTP) for simplicity.
 */
export function useAuth() {
    const { userId, setUser, reset } = useAppStore();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Check existing session on mount
    useEffect(() => {
        checkSession();

        // Listen for auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                if (session?.user) {
                    setUser(session.user.id, session.user.email ?? null);
                } else {
                    setUser(null, null);
                }
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    async function checkSession() {
        try {
            // Race against a timeout so the app never gets stuck loading
            const timeout = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Timeout')), 5000)
            );
            const sessionCheck = supabase.auth.getSession();
            const { data: { session } } = await Promise.race([sessionCheck, timeout]) as any;

            if (session?.user) {
                setUser(session.user.id, session.user.email ?? null);

                // Ensure user row exists (non-blocking)
                supabase.from('users').upsert(
                    {
                        id: session.user.id,
                        email: session.user.email,
                        last_seen_at: new Date().toISOString(),
                    },
                    { onConflict: 'id' }
                ).then(() => { });
            }
        } catch (err: any) {
            console.warn('Session check failed:', err?.message);
            // Don't set error here — just let the auth screen show
        } finally {
            setLoading(false);
        }
    }

    /**
     * Helper to ensure user exists in our DB
     */
    async function ensureUserRecord(user: any) {
        if (!user) return;
        await supabase.from('users').upsert(
            {
                id: user.id,
                email: user.email,
                last_seen_at: new Date().toISOString(),
            },
            { onConflict: 'id' }
        );
    }

    /**
     * Sign up with email + password. Creates a new account.
     */
    async function signUp(email: string, password: string) {
        setError(null);
        try {
            const { data, error: authError } = await supabase.auth.signUp({
                email,
                password,
            });
            if (authError) throw authError;

            // For Supabase with "Confirm email" OFF, user is immediately signed in.
            if (data.session?.user) {
                await ensureUserRecord(data.session.user);
                return { success: true, needsConfirmation: false };
            }
            return { success: true, needsConfirmation: true };
        } catch (err: any) {
            setError(err.message || 'Sign up failed');
            return { success: false, needsConfirmation: false };
        }
    }

    /**
     * Sign in with email + password.
     */
    async function signIn(email: string, password: string) {
        setError(null);
        try {
            const { data, error: authError } = await supabase.auth.signInWithPassword({
                email,
                password,
            });
            if (authError) throw authError;

            if (data.session?.user) {
                await ensureUserRecord(data.session.user);
            }
            return true;
        } catch (err: any) {
            setError(err.message || 'Sign in failed');
            return false;
        }
    }

    async function signOut() {
        await supabase.auth.signOut();
        reset();
    }

    return {
        userId,
        loading,
        error,
        setError,
        isAuthenticated: !!userId,
        signUp,
        signIn,
        signOut,
    };
}
