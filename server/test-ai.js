import dotenv from 'dotenv'
import { GoogleGenerativeAI } from '@google/generative-ai'

dotenv.config()

async function testAI() {
  console.log('Testing Google Gemini AI functionality...')

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey || apiKey === 'your_gemini_api_key') {
    console.log('❌ API key not configured properly')
    return
  }

  try {
    const ai = new GoogleGenerativeAI(apiKey)
    const model = ai.getGenerativeModel({ model: 'gemini-pro' })

    const prompt = 'Say "Hello from BloodBridge AI!" in a friendly way.'

    console.log('📤 Sending test prompt to Gemini...')
    const result = await model.generateContent(prompt)
    const response = result.response.text()

    console.log('✅ AI Response received:')
    console.log(response)

  } catch (error) {
    console.log('❌ AI Test failed:', error.message)
  }
}

testAI()