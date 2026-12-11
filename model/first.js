// model/first.js --- the first JavaScript UORJ lifts: plain functions written for this repository.
//
// `node src/uojs/cli.mjs model` lifts this file into app/src/Lifted.lex.tex (UJ-09). Each function the lift admits
// is held to Node's own answers; each one it refuses is a row of frontier.toml with the construct that stopped it.
// The last five are here to be refused: one for each of the first things real JavaScript needs next.

/**
 * @param {number} value
 * @param {number} low
 * @param {number} high
 */
export function clamp(value, low, high) {
    if (value < low) return low;
    if (value > high) return high;
    return value;
}

/**
 * The position an index names in a sequence of the given length, counting from the end when negative,
 * or -1 when it names none.
 * @param {number} index
 * @param {number} length
 */
export function safeIndex(index, length) {
    let at = index;
    if (at < 0) {
        at += length;
    }
    if (at < 0 || at >= length) return -1;
    return at;
}

/**
 * @param {number} a
 * @param {number} b
 */
export const distance = (a, b) => Math.abs(a - b);

/**
 * @param {number} n
 */
export function parity(n) {
    return n % 2 === 0 ? 'even' : 'odd';
}

/**
 * @param {number} count
 * @param {string} noun
 */
export function pluralize(count, noun) {
    const one = count === 1;
    return `${count} ${noun}${one ? '' : 's'}`;
}

/**
 * @param {string} name
 */
export function isSpecialToken(name) {
    const trimmed = name.trim();
    return trimmed.length > 2 && ((trimmed.startsWith('<') && trimmed.endsWith('>')) || (trimmed.startsWith('[') && trimmed.endsWith(']')));
}

/**
 * @param {string} name
 * @param {number} index
 */
export function tokenLabel(name, index) {
    if (isSpecialToken(name)) return name.trim();
    return pluralize(index, 'token') + ': ' + name;
}

export class Padding {
    /**
     * How many positions a row of `length` needs to reach the next multiple of 8, never past `limit`.
     * @param {number} length
     * @param {number} limit
     */
    static needed(length, limit) {
        const over = length % 8;
        let pad = over === 0 ? 0 : 8 - over;
        if (length + pad > limit) pad = Math.max(limit - length, 0);
        return pad;
    }
}

// ---- refused, each by its own cause

/**
 * @param {number} total
 * @param {number} count
 */
export function mean(total, count) {
    return total / count;
}

/**
 * @param {number} n
 */
export function triangle(n) {
    let sum = 0;
    for (let i = 1; i <= n; ++i) sum += i;
    return sum;
}

/**
 * @param {number[]} values
 */
export function first(values) {
    return values[0];
}

export function untyped(x) {
    return x + 1;
}

/**
 * @param {string} url
 */
export async function load(url) {
    const response = await fetch(url);
    return response.status;
}
