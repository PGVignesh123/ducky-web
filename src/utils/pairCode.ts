import { PAIR_CODE_LENGTH, PAIR_CODE_CHARS } from './constants';

/**
 * Generates a random pair code like "HK3V9M"
 * Uses only non-confusing characters (no 0/O, 1/I)
 */
export function generatePairCode(): string {
    let code = '';
    for (let i = 0; i < PAIR_CODE_LENGTH; i++) {
        code += PAIR_CODE_CHARS[Math.floor(Math.random() * PAIR_CODE_CHARS.length)];
    }
    return code;
}

/**
 * Validates a pair code format
 */
export function isValidPairCode(code: string): boolean {
    if (code.length !== PAIR_CODE_LENGTH) return false;
    return code.split('').every((c) => PAIR_CODE_CHARS.includes(c));
}
