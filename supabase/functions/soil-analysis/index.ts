// Supabase Edge Function: soil-analysis
// Server-side Google Gemini integration — NEVER exposes GEMINI_API_KEY to the browser.
// Deploy: supabase functions deploy soil-analysis
// Secret: supabase secrets set GEMINI_API_KEY=your_key_here

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const MODEL_ID = Deno.env.get('GEMINI_MODEL') || 'gemini-2.5-flash'
const MAX_BODY_BYTES = 32_768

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
      return jsonResponse(
        { error: 'GEMINI_API_KEY is not configured on the server.' },
        503,
      )
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })

    const { data: authData, error: authError } = await supabase.auth.getUser()
    if (authError || !authData.user) {
      return jsonResponse({ error: 'Unauthorized' }, 401)
    }

    const rawBody = await req.text()
    if (rawBody.length > MAX_BODY_BYTES) {
      return jsonResponse({ error: 'Payload too large' }, 413)
    }

    const payload = JSON.parse(rawBody) as {
      language?: 'en' | 'id' | 'tet'
      cropName?: string
      measurements?: Record<string, unknown>
      observations?: Record<string, unknown>
      environment?: Record<string, unknown>
    }

    const lang = payload.language === 'id' ? 'Indonesian' : payload.language === 'tet' ? 'Tetun (clear, simple Timor-Leste Tetun)' : 'English'

    const systemPrompt = [
      'You are SoilSense AI, an educational agricultural decision-support assistant.',
      `Respond strictly in ${lang}.`,
      'Rules:',
      '- Never invent missing measurements or claim to have tested the soil.',
      '- Never prescribe exact chemical fertilizer dosages without lab-verified evidence.',
      '- Separate observations, possible factors, missing information, and safe next checks.',
      '- Return valid JSON with keys: summary (string), potentialFactors (string[]), missingInformation (string[]), nextChecks (string[]), limitations (string).',
    ].join('\n')

    const userContent = JSON.stringify({
      cropName: payload.cropName ?? 'Unknown',
      measurements: payload.measurements ?? {},
      observations: payload.observations ?? {},
      environment: payload.environment ?? {},
    })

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
          contents: [{ role: 'user', parts: [{ text: userContent }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2,
          },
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
    const text = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
    if (!text) return jsonResponse({ error: 'Empty response from Gemini.' }, 502)

    const structured = JSON.parse(text)
    return jsonResponse({
      model: MODEL_ID,
      analysisMethod: 'hybrid_ai',
      result: structured,
    })
  } catch (err) {
    console.error('soil-analysis error:', err instanceof Error ? err.message : 'unknown')
    return jsonResponse({ error: 'Internal server error' }, 500)
  }
})
