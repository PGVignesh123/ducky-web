// App-wide constants

export const PAIR_CODE_LENGTH = 6;
export const PAIR_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no confusing chars (0/O, 1/I)

export const INTERACTION_COOLDOWN_MS = 2000; // 2 second cooldown between taps

export const MOOD_THRESHOLDS = {
    LOVE_HOURS: 1,      // received interaction < 1h ago
    HAPPY_HOURS: 6,     // received interaction < 6h ago
    NEUTRAL_HOURS: 24,  // received interaction < 24h ago
    // > 24h = sad
} as const;

export const INTERACTION_LABELS: Record<string, { emoji: string; label: string; pushBody: string }> = {
    thinking_of_you: {
        emoji: '💛',
        label: 'Thinking of you',
        pushBody: 'Someone is thinking of you 💛',
    },
    hydration_reminder: {
        emoji: '💧',
        label: 'Drink water!',
        pushBody: 'Time to drink water! 💧',
    },
};
