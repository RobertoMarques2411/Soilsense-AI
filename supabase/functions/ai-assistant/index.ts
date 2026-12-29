// Supabase Edge Function: ai-assistant
// Conversational agricultural education assistant powered by Gemini (server-side only).
// Deploy: supabase functions deploy ai-assistant
// Secret: supabase secrets set GEMINI_API_KEY=your_key_here

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const MODEL_ID = Deno.env.get('GEMINI_MODEL') || 'gemini-2.5-flash'
const MAX_QUESTION_CHARS = 2000

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS })
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405)

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return jsonResponse({ error: 'Missing Authorization header' }, 401)

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY') ?? ''

    if (!geminiApiKey) {
      return jsonResponse({ error: 'GEMINI_API_KEY is not configured on the server.' }, 503)
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })
    const { data: authData, error: authError } = await supabase.auth.getUser()
    if (authError || !authData.user) return jsonResponse({ error: 'Unauthorized' }, 401)

    const payload = (await req.json()) as {
      question?: string
      language?: 'en' | 'id' | 'tet'
      context?: Record<string, unknown>
    }

    const question = (payload.question ?? '').trim()
    if (!question) return jsonResponse({ error: 'Question is required.' }, 400)
    if (question.length > MAX_QUESTION_CHARS) {
      return jsonResponse({ error: `Question exceeds ${MAX_QUESTION_CHARS} characters.` }, 400)
    }

    const lang = payload.language === 'id' ? 'Indonesian' : payload.language === 'tet' ? 'Tetun (clear, simple Timor-Leste Tetun)' : 'English'
    const systemPrompt = [
      'You are the SoilSense AI Assistant helping small-scale farmers, home gardeners, and students.',
      `Respond in ${lang} unless the user explicitly requests another language.`,
      'Be beginner-friendly, honest about uncertainty, never claim to have tested the user’s soil, and avoid prescribing exact chemical dosages without lab data.',
    ].join('\n')

    const userPrompt = payload.context
      ? `Context (provided by user): ${JSON.stringify(payload.context)}\n\nQuestion: ${question}`
      : question

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_ID}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': geminiApiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.4 },
        }),
      },
    )

    if (!geminiRes.ok) {
      const status = geminiRes.status === 429 ? 429 : 502
      return jsonResponse(
        { error: status === 429 ? 'AI rate limit reached. Please retry shortly.' : 'Gemini service unavailable.' },
        status,
      )
    }

    const geminiJson = await geminiRes.json()
    const reply = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
    if (!reply) return jsonResponse({ error: 'Empty response from Gemini.' }, 502)

    return jsonResponse({
      model: MODEL_ID,
      reply,
    })
  } catch (err) {
    console.error('ai-assistant error:', err instanceof Error ? err.message : 'unknown')
    return jsonResponse({ error: 'Internal server error' }, 500)
  }
})
