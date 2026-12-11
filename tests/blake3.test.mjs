// BLAKE3 against its published answers, and across the chunk and tree boundaries against answers UOPython's
// independent implementation gave for the same bytes (byte i is i mod 251).
import assert from 'node:assert/strict';
import test from 'node:test';
import { blake3Hex } from '../src/uojs/blake3.mjs';

test('published answers', () => {
  assert.equal(blake3Hex(''), 'af1349b9f5f9a1a6a0404dea36dcc9499bcb25c9adc112b7cc9a93cae41f3262');
  assert.equal(blake3Hex('abc'), '6437b3ac38465133ffb63b75273a8db548c558465d79db03fd359c6cd5bd9d85');
});

test('a 31,744-byte input, 31 chunks', () => {
  const input = Uint8Array.from({ length: 31744 }, (_, i) => i % 251);
  assert.equal(blake3Hex(input), '62b6960e1a44bcc1eb1a611a8d6235b6b4b78f32e7abc4fb4c6cdcce94895c47');
});
