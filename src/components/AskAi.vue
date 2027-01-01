<script setup>
import { ref, nextTick, onMounted } from 'vue'
import { marked } from 'marked'

// Same backend the old floating widget used (shared serverless API hub).
const API_URL = 'https://shared-service.vercel.app/api/deployandpray/chat'
const LINKEDIN = 'https://www.linkedin.com/in/lazarkulasevic/'

const suggestions = [
  'Is Lazar open to work?',
  'Summarize him for a recruiter',
  'What did he build with TipTap?',
  'How does he test releases?'
]

const messages = ref([])
const input = ref('')
const busy = ref(false)
const log = ref(null)
const field = ref(null)

marked.setOptions({ breaks: true, gfm: true })
// A model reply may only link to web pages and email: no javascript: links, no remote images.
marked.use({
  walkTokens(token) {
    if (token.type === 'link' && !/^(https?:|mailto:|\/|#)/i.test(token.href)) token.href = '#ask'
  },
  renderer: { image: ({ text }) => text }
})

// Escape raw HTML before markdown parsing, so model output can never inject markup.
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const render = (s) => marked.parse(escape(s))

async function scrollDown() {
  await nextTick()
  log.value?.scrollTo({ top: log.value.scrollHeight, behavior: 'smooth' })
}

async function ask(text) {
  const message = (text ?? input.value).trim()
  if (!message || busy.value) return
  const history = messages.value.slice(-4).map(({ role, content }) => ({ role, content }))
  messages.value.push({ role: 'user', content: message })
  input.value = ''
  busy.value = true
  scrollDown()

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history })
    })
    if (res.status === 429) throw new Error('rate')
    if (!res.ok) throw new Error('api')
    const data = await res.json()
    messages.value.push({ role: 'assistant', content: data.reply?.trim() || 'Sorry, I could not generate a response.' })
  } catch (e) {
    const content =
      e.message === 'rate'
        ? `Too many requests right now — the backend rate-limits to prevent abuse. Try again in a moment, or reach out on [LinkedIn](${LINKEDIN}).`
        : `Couldn't reach the AI service. Please try again later, or contact Lazar on [LinkedIn](${LINKEDIN}).`
    messages.value.push({ role: 'assistant', content })
  } finally {
    busy.value = false
    scrollDown()
  }
}

onMounted(() => {
  // The command palette sends people here as /?ask=<question>#ask
  const q = new URLSearchParams(location.search).get('ask')
  if (q) {
    history.replaceState(null, '', location.pathname + location.hash)
    ask(q)
  }
})
</script>

<template>
  <div class="ask">
    <div v-if="messages.length" ref="log" class="log" aria-live="polite">
      <div v-for="(m, i) in messages" :key="i" :class="['msg', m.role]">
        <span class="who">{{ m.role === 'user' ? 'you' : 'ai' }}</span>
        <div class="body" v-html="render(m.content)"></div>
      </div>
      <div v-if="busy" class="msg assistant">
        <span class="who">ai</span>
        <div class="body typing" aria-label="Thinking"><span></span><span></span><span></span></div>
      </div>
    </div>

    <form class="form" @submit.prevent="ask()">
      <label for="ask-input" class="sr-only">Ask a question about Lazar</label>
      <input
        id="ask-input"
        ref="field"
        v-model="input"
        type="text"
        maxlength="500"
        placeholder="What did Lazar build with TipTap?"
        :disabled="busy"
      />
      <button type="submit" class="btn btn-primary" :disabled="busy || !input.trim()">Ask</button>
    </form>

    <div v-if="!messages.length" class="chips" role="group" aria-label="Example questions">
      <button v-for="s in suggestions" :key="s" type="button" class="chip-btn" @click="ask(s)">{{ s }}</button>
    </div>

    <details class="privacy">
      <summary>What happens to your question</summary>
      <p>
        Your question and the last few messages go to my API on Vercel, then to Groq, which runs the AI model. I don't
        store or log what you write. Vercel counts requests per IP address to prevent abuse. Please don't share personal
        details.
      </p>
    </details>
  </div>
</template>

<style scoped>
.ask {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.log {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-height: 420px;
  overflow-y: auto;
  padding: 4px 4px 4px 0;
}
.msg {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}
.who {
  flex: none;
  width: 34px;
  padding-top: 3px;
  font: 12px var(--font-mono);
  color: var(--text-3);
}
.assistant .who {
  color: var(--green);
}
.body {
  min-width: 0;
  font-size: 16px;
  line-height: 1.6;
  color: var(--text-2);
}
.user .body {
  color: var(--text);
}
.body :deep(p) {
  margin: 0 0 0.6em;
}
.body :deep(p:last-child) {
  margin: 0;
}
.body :deep(a) {
  text-decoration: underline;
}
.typing {
  display: flex;
  gap: 5px;
  padding-top: 8px;
}
.typing span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--text-3);
  animation: pulse 1s infinite;
}
.typing span:nth-child(2) {
  animation-delay: 0.15s;
}
.typing span:nth-child(3) {
  animation-delay: 0.3s;
}
.form {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.form input {
  flex: 999 1 320px;
  min-width: 0;
  height: 56px;
  padding: 0 20px;
  background: var(--bg);
  border: 1px solid var(--line-strong);
  border-radius: 14px;
  color: var(--text);
  font: 15px var(--font-mono);
}
.form input:focus {
  outline: none;
  border-color: var(--green);
}
.form .btn {
  flex: 1 0 auto;
  min-height: 56px;
  justify-content: center;
  padding-inline: 28px;
  border-radius: 14px;
}
.form .btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.chip-btn {
  min-height: 44px;
  padding: 0 16px;
  background: transparent;
  border: 1px solid var(--line-strong);
  border-radius: 999px;
  color: var(--text-2);
  font: 14px var(--font-sans);
  cursor: pointer;
}
.chip-btn:hover {
  border-color: var(--green);
  color: var(--text);
}
.privacy {
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-2);
}
.privacy summary {
  width: fit-content;
  padding: 12px 0;
  cursor: pointer;
}
.privacy summary:hover {
  color: var(--text);
}
.privacy p {
  max-width: 70ch;
  margin: 0;
}
</style>
