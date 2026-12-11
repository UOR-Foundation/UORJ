// The starter page's behaviour. The model decides every answer; this file only shows them.
// prism.js (written by the build) gives globalThis.prism, and prism-ui.js gives globalThis.ui. Scripts never import
// each other: a holospace inlines each file into one document.
const { invoke } = globalThis.prism;
const { h } = globalThis.ui;

const form = document.getElementById('composer');
const input = document.getElementById('request');
const send = document.getElementById('send');
const thread = document.getElementById('thread');
const intro = document.getElementById('intro');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const text = input.value;
  if (text.trim() === '' || send.disabled) return;
  intro.hidden = true;
  input.value = '';
  send.disabled = true;
  send.setAttribute('aria-busy', 'true');
  thread.append(h('li', { slot: 'bubble', from: 'me' }, text));
  const answer = h('li', { slot: 'bubble', from: 'them', 'data-pending': true }, 'Thinking…');
  thread.append(answer);
  try {
    answer.textContent = await invoke(text);
  } catch (error) {
    answer.textContent = error.message;
    answer.toggleAttribute('data-failed', true);
  } finally {
    answer.removeAttribute('data-pending');
    send.disabled = false;
    send.removeAttribute('aria-busy');
    input.focus();
  }
});
