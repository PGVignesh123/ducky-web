import { DuckMood, Interaction } from '../types';
import { MOOD_THRESHOLDS } from './constants';

/**
 * Calculates the duck's mood based on the most recent interaction
 * received FROM partner (not sent by current user).
 *
 * - love:    received < 1 hour ago
 * - happy:   received < 6 hours ago
 * - neutral: received < 24 hours ago
 * - sad:     no interaction today (or ever)
 */
export function calculateDuckMood(
    interactions: Interaction[],
    currentUserId: string
): DuckMood {
    // Find the most recent interaction received FROM partner
    const received = interactions
        .filter((i) => i.sender_id !== currentUserId)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    if (received.length === 0) return 'sad';

    const latest = received[0];
    const lastReceived = new Date(latest.created_at);
    const hoursSince = (Date.now() - lastReceived.getTime()) / (1000 * 60 * 60);

    // If an interaction was received very recently, match the exact mood
    if (hoursSince < MOOD_THRESHOLDS.LOVE_HOURS) {
        if (latest.type === 'love') return 'love';
        if (latest.type === 'sparkles') return 'sparkles';
        if (latest.type === 'hydration_reminder') return 'water';
        if (latest.type === 'thinking_of_you') return 'sparkles'; // legacy fallback
        return 'love';
    }

    // Otherwise decay to time-based happy/neutral/sad
    if (hoursSince < MOOD_THRESHOLDS.HAPPY_HOURS) return 'happy';
    if (hoursSince < MOOD_THRESHOLDS.NEUTRAL_HOURS) return 'neutral';
    return 'sad';
}
