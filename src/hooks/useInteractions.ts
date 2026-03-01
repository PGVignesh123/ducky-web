import { useEffect, useCallback } from 'react';
import { supabase } from '../utils/supabase';
import { useAppStore } from '../store/useAppStore';
import { Interaction, InteractionType } from '../types';
import { INTERACTION_COOLDOWN_MS } from '../utils/constants';

/**
 * Handles sending interactions and subscribing to Realtime updates.
 */
export function useInteractions() {
    const {
        userId,
        pair,
        recentInteractions,
        isSending,
        lastTapTime,
        setRecentInteractions,
        addInteraction,
        setIsSending,
        setLastTapTime,
    } = useAppStore();

    // Fetch recent interactions on mount (last 48h)
    useEffect(() => {
        if (pair?.id) fetchRecentInteractions();
    }, [pair?.id]);

    // Subscribe to Realtime
    useEffect(() => {
        if (!pair?.id || !userId) return;

        const channel = supabase
            .channel(`pair:${pair.id}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'interactions',
                    filter: `pair_id=eq.${pair.id}`,
                },
                (payload) => {
                    const interaction = payload.new as Interaction;
                    // Only add if it's from the partner (we already added ours optimistically)
                    if (interaction.sender_id !== userId) {
                        addInteraction(interaction);
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [pair?.id, userId]);

    async function fetchRecentInteractions() {
        if (!pair?.id) return;

        const since = new Date();
        since.setHours(since.getHours() - 48);

        const { data } = await supabase
            .from('interactions')
            .select()
            .eq('pair_id', pair.id)
            .gte('created_at', since.toISOString())
            .order('created_at', { ascending: false })
            .limit(200);

        if (data) {
            setRecentInteractions(data as Interaction[]);
        }
    }

    /**
     * Send a tap interaction. Includes cooldown enforcement.
     */
    const sendInteraction = useCallback(
        async (type: InteractionType): Promise<boolean> => {
            if (!userId || !pair?.id || isSending) return false;

            // Enforce cooldown
            if (lastTapTime && Date.now() - lastTapTime < INTERACTION_COOLDOWN_MS) {
                return false;
            }

            setIsSending(true);
            setLastTapTime(Date.now());

            try {
                const { data, error } = await supabase
                    .from('interactions')
                    .insert({
                        pair_id: pair.id,
                        sender_id: userId,
                        type,
                    })
                    .select()
                    .single();

                if (error) throw error;

                // Optimistic update
                addInteraction(data as Interaction);
                return true;
            } catch (err) {
                console.error('Failed to send interaction:', err);
                return false;
            } finally {
                setIsSending(false);
            }
        },
        [userId, pair?.id, isSending, lastTapTime]
    );

    return {
        recentInteractions,
        isSending,
        sendInteraction,
        fetchRecentInteractions,
    };
}
