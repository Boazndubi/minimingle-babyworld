const express = require('express')
const { chat } = require('../services/chatbot')

const router = express.Router()

router.post('/', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'Chat is not available right now.' })
  }
  const raw = Array.isArray(req.body?.messages) ? req.body.messages : []
  const messages = raw
    .slice(-12)
    .filter(m => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string' && m.content.trim())
    .map(m => ({ role: m.role, content: m.content.slice(0, 1000) }))

  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Send a message first.' })
  }
  try {
    res.json({ reply: await chat(messages) })
  } catch (err) {
    console.error('Chat error:', err.response?.data || err.message)
    res.status(502).json({ error: 'Chat is busy. Please try again.' })
  }
})

module.exports = router