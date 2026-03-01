import { create } from 'zustand';
import { DuckMood, Interaction, Pair } from '../types';
import { calculateDuckMood } from '../utils/duckMood';
import { calculateStreak } from '../utils/streakCalc';

interface AppState {
    // Auth
    userId: string | null;
    userEmail: string | null;

    // Pair
    pair: Pair | null;

    // Interactions (last 48 hours)
    recentInteractions: Interaction[];

    // Derived
    duckMood: DuckMood;
    streakCount: number;
    bothInteractedToday: boolean;

    // UI
    isSending: boolean;
    lastTapTime: number | null;

    // Actions
    setUser: (id: string | null, email: string | null) => void;
    setPair: (pair: Pair | null) => void;
    setRecentInteractions: (interactions: Interaction[]) => void;
    addInteraction: (interaction: Interaction) => void;
    setIsSending: (sending: boolean) => void;
    setLastTapTime: (time: number | null) => void;
    recalculate: () => void;
    reset: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
    // Initial state
    userId: null,
    userEmail: null,
    pair: null,
    recentInteractions: [],
    duckMood: 'sad',
    streakCount: 0,
    bothInteractedToday: false,
    isSending: false,
    lastTapTime: null,

    // Actions
    setUser: (id, email) => set({ userId: id, userEmail: email }),

    setPair: (pair) => set({ pair }),

    setRecentInteractions: (interactions) => {
        set({ recentInteractions: interactions });
        get().recalculate();
    },

    addInteraction: (interaction) => {
        set((state) => ({
            recentInteractions: [interaction, ...state.recentInteractions],
        }));
        get().recalculate();
    },

    setIsSending: (sending) => set({ isSending: sending }),

    setLastTapTime: (time) => set({ lastTapTime: time }),

    recalculate: () => {
        const { recentInteractions, userId, pair } = get();
        if (!userId || !pair) return;

        const duckMood = calculateDuckMood(recentInteractions, userId);
        const { streakCount, bothInteractedToday } = calculateStreak(
            recentInteractions,
            pair.user_a,
            pair.user_b
        );

        set({ duckMood, streakCount, bothInteractedToday });
    },

    reset: () =>
        set({
            userId: null,
            userEmail: null,
            pair: null,
            recentInteractions: [],
            duckMood: 'sad',
            streakCount: 0,
            bothInteractedToday: false,
            isSending: false,
            lastTapTime: null,
        }),
}));
