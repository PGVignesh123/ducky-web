// Supabase Edge Function: send-push
// Triggered by Postgres trigger on interactions INSERT
// Sends Expo push notification to the partner

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req: Request) => {
    try {
        const { pair_id, sender_id, type } = await req.json();

        const supabase = createClient(
            Deno.env.get('SUPABASE_URL')!,
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
        );

        // Find the pair to get the partner's ID
        const { data: pair, error: pairError } = await supabase
            .from('pairs')
            .select('user_a, user_b')
            .eq('id', pair_id)
            .single();

        if (pairError || !pair) {
            return new Response('Pair not found', { status: 404 });
        }

        // Figure out who the partner is (not the sender)
        const partnerId = pair.user_a === sender_id ? pair.user_b : pair.user_a;
        if (!partnerId) {
            return new Response('No partner in pair', { status: 200 });
        }

        // Get partner's push token(s)
        const { data: tokens } = await supabase
            .from('device_tokens')
            .select('expo_push_token')
            .eq('user_id', partnerId);

        if (!tokens?.length) {
            return new Response('No push token found', { status: 200 });
        }

        // Different messages for different interaction types
        const messages: Record<string, { title: string; body: string }> = {
            thinking_of_you: {
                title: '🐥 Ducky',
                body: 'Someone is thinking of you 💛',
            },
            hydration_reminder: {
                title: '🐥 Ducky',
                body: 'Time to drink water! 💧',
            },
        };

        const msg = messages[type] || messages.thinking_of_you;

        // Send via Expo Push API
        const pushResponse = await fetch('https://exp.host/--/api/v2/push/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(
                tokens.map((t: { expo_push_token: string }) => ({
                    to: t.expo_push_token,
                    sound: 'default',
                    title: msg.title,
                    body: msg.body,
                    data: { type, pair_id },
                }))
            ),
        });

        const result = await pushResponse.json();
        return new Response(JSON.stringify(result), {
            headers: { 'Content-Type': 'application/json' },
            status: 200,
        });
    } catch (error) {
        console.error('Push notification error:', error);
        return new Response('Internal error', { status: 500 });
    }
});
