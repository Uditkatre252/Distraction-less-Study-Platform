import express from 'express';
import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

router.post('/ask', async (req, res) => {
  try {
    const { question, videoTitle, videoDescription, conversationHistory = [] } = req.body;

    if (!question) return res.status(400).json({ error: 'Question required' });

    const OPENAI_KEY = process.env.OPENAI_API_KEY;
    if (!OPENAI_KEY || OPENAI_KEY === 'YOUR_OPENAI_API_KEY_HERE') {
      return res.status(503).json({
        error: 'OpenAI API key not configured',
        answer: `I'm your DSP AI assistant! To enable real AI responses, please add your OpenAI API key to the server .env file. In the meantime, I can tell you that you're watching: "${videoTitle}". Ask me anything about the video once the API is configured!`
      });
    }

    const systemPrompt = `You are DSP's intelligent study assistant. The user is currently watching a YouTube video.

Video Title: ${videoTitle || 'Unknown'}
Video Description: ${videoDescription ? videoDescription.slice(0, 500) : 'Not available'}

Your role:
- Help the student understand the video content
- Provide summaries, explanations, and clarifications
- Answer questions about topics covered in the video
- Give study tips and suggest related concepts
- Be concise, clear, and educational
- Use markdown formatting for better readability (bullet points, bold, etc.)

Keep responses focused, educational, and under 300 words unless a detailed explanation is needed.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.slice(-6).map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: question }
    ];

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        max_tokens: 1024,
        messages
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENAI_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const answer = response.data.choices[0]?.message?.content || 'No response generated';
    res.json({ answer });
  } catch (err) {
    console.error('Chat error:', err.response?.data || err.message);
    res.status(500).json({
      error: 'Chat failed',
      answer: 'Sorry, I encountered an error. Please try again.'
    });
  }
});

export default router;
