
import OpenAI from 'openai'

export async function generateAIResponse(
  message: string
): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured.')
  }

  const openai = new OpenAI({
    apiKey
  })

  const response = await openai.responses.create({
    model: 'gpt-4.1-mini',
    instructions: `
      You are Chat-bot, a helpful and friendly AI assistant.

      Give clear, accurate, and useful answers.
      Explain difficult concepts in simple language.
      When answering programming questions, provide examples.
      Be respectful and supportive.
    `,
    input: message
  })

  return response.output_text
}
