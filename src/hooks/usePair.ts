import { useState } from 'react';
import { supabase } from '../utils/supabase';
import { useAppStore } from '../store/useAppStore';
import { generatePairCode } from '../utils/pairCode';
import { Pair } from '../types';

/**
 * Handles pair creation and joining.
 */
export function usePair() {
    const { userId, pair, setPair, setUser } = useAppStore();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /**
     * Creates a new pair and returns the pair code for sharing.
     */
    async function createPair(): Promise<string | null> {
        if (!userId) return null;
        setLoading(true);
        setError(null);

        try {
            const pairCode = generatePairCode();

            const { data, error: dbError } = await supabase
                .from('pairs')
                .insert({
                    pair_code: pairCode,
                    user_a: userId,
                })
                .select()
                .single();

            if (dbError) throw dbError;

            // Link user to pair
            await supabase
                .from('users')
                .update({ pair_id: data.id })
                .eq('id', userId);

            setPair(data as Pair);
            return pairCode;
        } catch (err: any) {
            setError(err.message || 'Failed to create pair');
            return null;
        } finally {
            setLoading(false);
        }
    }

    /**
     * Joins an existing pair using a pair code.
     */
    async function joinPair(code: string): Promise<boolean> {
        if (!userId) return false;
        setLoading(true);
        setError(null);

        try {
            // Find the pair
            const { data: pairData, error: findError } = await supabase
                .from('pairs')
                .select()
                .eq('pair_code', code.toUpperCase())
                .single();

            if (findError || !pairData) {
                setError('Pair code not found');
                return false;
            }

            if (pairData.user_b) {
                setError('This pair is already full');
                return false;
            }

            if (pairData.user_a === userId) {
                setError("You can't join your own pair");
                return false;
            }

            // Join the pair
            const { data: updated, error: joinError } = await supabase
                .from('pairs')
                .update({ user_b: userId })
                .eq('id', pairData.id)
                .select()
                .single();

            if (joinError) throw joinError;

            // Link user to pair
            await supabase
                .from('users')
                .update({ pair_id: updated.id })
                .eq('id', userId);

            setPair(updated as Pair);
            return true;
        } catch (err: any) {
            setError(err.message || 'Failed to join pair');
            return false;
        } finally {
            setLoading(false);
        }
    }

    /**
     * Fetches the current user's pair on app load.
     */
    async function fetchPair(): Promise<void> {
        if (!userId) return;
        setLoading(true);

        try {
            const { data: userData } = await supabase
                .from('users')
                .select('pair_id')
                .eq('id', userId)
                .single();

            if (!userData?.pair_id) {
                setPair(null);
                return;
            }

            const { data: pairData } = await supabase
                .from('pairs')
                .select()
                .eq('id', userData.pair_id)
                .single();

            setPair(pairData as Pair | null);

            // Set up real-time listener for when the partner joins
            if (pairData && !pairData.user_b) {
                const channel = supabase
                    .channel(`pair_${pairData.id}`)
                    .on(
                        'postgres_changes',
                        {
                            event: 'UPDATE',
                            schema: 'public',
                            table: 'pairs',
                            filter: `id=eq.${pairData.id}`,
                        },
                        (payload) => {
                            setPair(payload.new as Pair);
                            // Unsubscribe once joined
                            if (payload.new.user_b) {
                                import('react-native').then(({ Alert }) => {
                                    Alert.alert('Partner Connected! 🐣', "Your partner just joined. You're ready to go!");
                                });
                                supabase.removeChannel(channel);
                            }
                        }
                    )
                    .subscribe();
            }

        } catch (err) {
            console.error('Failed to fetch pair:', err);
        } finally {
            setLoading(false);
        }
    }

    return {
        pair,
        loading,
        error,
        isPaired: !!pair?.user_b,
        isWaitingForPartner: !!pair && !pair.user_b,
        createPair,
        joinPair,
        fetchPair,
    };
}
