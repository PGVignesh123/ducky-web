// Types shared across the Ducky app

export type InteractionType = 'thinking_of_you' | 'hydration_reminder' | 'sparkles' | 'love';

export type DuckMood = 'love' | 'happy' | 'neutral' | 'sad' | 'sparkles' | 'water';

export interface User {
    id: string;
    email: string;
    pair_id: string | null;
    created_at: string;
    last_seen_at: string;
}

export interface Pair {
    id: string;
    pair_code: string;
    user_a: string;
    user_b: string | null;
    streak_count: number;
    streak_last_date: string | null;
    created_at: string;
}

export interface Interaction {
    id: string;
    pair_id: string;
    sender_id: string;
    type: InteractionType;
    created_at: string;
}

export interface DeviceToken {
    id: string;
    user_id: string;
    expo_push_token: string;
    platform: 'ios' | 'android';
    updated_at: string;
}
