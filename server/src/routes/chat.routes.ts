
import { Router } from 'express'
import { z } from 'zod'
import { generateAIResponse } from '../services/ai.service.js'

const router = Router()

const chatSchema = z.object({
  message: z.string()
    .trim()
    .min(1, 'Message cannot be empty')
    .max(4000, 'Message is too long')
})

router.post('/', async (req, res) => {
  const result = chatSchema.safeParse(req.body)

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid message',
      errors: result.error.flatten()
    })
  }

  try {
    const { message } = result.data

    const aiResponse = await generateAIResponse(message)

    return res.status(200).json({
      success: true,
      message: 'AI response generated successfully!',
      data: {
        userMessage: message,
        aiResponse
      }
    })
  } catch (error) {
    console.error('AI generation error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to generate an AI response. Please try again.'
    })
  }
})

export default router
