import { Interaction } from '../types';

/**
 * Calculates the current streak count.
 *
 * A "streak day" is a calendar day (UTC) where BOTH users
 * sent at least one interaction. We count consecutive streak days
 * walking backwards from yesterday (today is still in progress).
 *
 * Returns { streakCount, bothInteractedToday }
 */
export function calculateStreak(
    interactions: Interaction[],
    userA: string,
    userB: string | null
): { streakCount: number; bothInteractedToday: boolean } {
    if (!userB) return { streakCount: 0, bothInteractedToday: false };

    // Group interactions by calendar day (UTC) and track who interacted
    const dayMap = new Map<string, Set<string>>();

    for (const interaction of interactions) {
        const day = new Date(interaction.created_at).toISOString().split('T')[0]; // "2025-03-01"
        if (!dayMap.has(day)) dayMap.set(day, new Set());
        dayMap.get(day)!.add(interaction.sender_id);
    }

    // Check if both interacted today
    const today = new Date().toISOString().split('T')[0];
    const todayUsers = dayMap.get(today);
    const bothInteractedToday = todayUsers ? todayUsers.has(userA) && todayUsers.has(userB) : false;

    // Walk backwards from yesterday counting consecutive mutual days
    let streakCount = 0;
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - 1); // start from yesterday

    for (let i = 0; i < 365; i++) {
        const dayKey = date.toISOString().split('T')[0];
        const users = dayMap.get(dayKey);

        if (users && users.has(userA) && users.has(userB)) {
            streakCount++;
            date.setUTCDate(date.getUTCDate() - 1);
        } else {
            break; // streak broken
        }
    }

    // If both interacted today, include today in the streak
    if (bothInteractedToday) {
        streakCount++;
    }

    return { streakCount, bothInteractedToday };
}
