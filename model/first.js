// model/first.js --- the first JavaScript UORJ lifts: plain functions written for this repository.
//
// `node src/uorj/cli.mjs model` lifts this file into app/src/Lifted.lex.tex (UJ-09). Each function the lift admits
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

// ---- values the checker gives no one type: a JsValue each

/**
 * The display name of a token record, or its id when it has none.
 * @param {{ id: number, name?: string }} token
 */
export function displayName(token) {
    return token.name ?? `#${token.id}`;
}

/**
 * The first element, or undefined for an empty list.
 * @param {number[]} values
 */
export function first(values) {
    return values[0];
}

export function untyped(x) {
    return x + 1;
}

/**
 * A summary of a token list: its size and whether it holds the end-of-text marker.
 * @param {string[]} tokens
 */
export function summary(tokens) {
    const out = { size: tokens.length, closed: tokens.includes('</s>') };
    if (tokens.length === 0) out.note = 'empty';
    return out;
}

/**
 * Orders of values of no one type, each as JavaScript compares them: text, numbers, or false for NaN.
 * @param {unknown} a
 * @param {unknown} b
 */
export function orders(a, b) {
    return [a < b, a <= b, a > b, a >= b];
}

/** @param {unknown} value */
export function kind(value) {
    if (value === null) return 'null';
    if (Array.isArray(value)) return 'list';
    return typeof value;
}

// ---- nested functions: each callback lifted on its own, the outer names it reads as parameters

/**
 * Whether any value passes the limit. The callback is lifted; the outer function, which passes it to some, is not yet.
 * @param {number} limit
 * @param {number[]} values
 */
export function anyOver(limit, values) {
    return values.some((value) => value > limit);
}

/** @param {string[]} words */
export function labels(words) {
    return words.map((word) => (word.length > 3 ? word.trim() : `short:${word}`));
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
 * Pushes to the caller's own list: a change the caller sees, which a function of its arguments does not hold.
 * @param {string[]} tokens
 */
export function close(tokens) {
    tokens.push('</s>');
    return tokens.length;
}

/**
 * @param {unknown} a
 * @param {unknown} b
 */
export function same(a, b) {
    return a == b;
}

/**
 * @param {string} url
 */
export async function load(url) {
    const response = await fetch(url);
    return response.status;
}
