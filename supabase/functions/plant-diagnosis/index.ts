// Supabase Edge Function: plant-diagnosis
// Multimodal plant photo screening via Google Gemini Vision (server-side only).
// Deploy: supabase functions deploy plant-diagnosis
// Secret: supabase secrets set GEMINI_API_KEY=your_key_here

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const MODEL_ID = Deno.env.get('GEMINI_MODEL') || 'gemini-2.5-flash'
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_BASE64_LENGTH = 7_000_000 // ~5 MB binary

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
      language?: 'en' | 'id' | 'tet'
      cropName?: string
      symptoms?: string[]
      context?: Record<string, unknown>
      imageBase64?: string
      imageMimeType?: string
    }

    if (payload.imageBase64) {
      if (!payload.imageMimeType || !ALLOWED_MIME_TYPES.has(payload.imageMimeType)) {
        return jsonResponse({ error: 'Unsupported image format. Use JPEG, PNG, or WebP.' }, 400)
      }
      if (payload.imageBase64.length > MAX_BASE64_LENGTH) {
        return jsonResponse({ error: 'Image too large (max 5 MB).' }, 413)
      }
    }

    const lang = payload.language === 'id' ? 'Indonesian' : payload.language === 'tet' ? 'Tetun (clear, simple Timor-Leste Tetun)' : 'English'
    const systemPrompt = [
      'You are SoilSense AI, performing preliminary educational plant-health screening.',
      `Respond strictly in ${lang}.`,
      'Rules:',
      '- Never claim a confirmed disease diagnosis or fabricate confidence percentages.',
      '- Never prescribe exact chemical pesticide or fertilizer dosages.',
      '- If an image is blurry or insufficient, explicitly ask for a clearer photo.',
      '- Always state this is an AI-assisted preliminary assessment, not a laboratory or expert diagnosis.',
      '- Return valid JSON with keys: visualObservations (string[]), possibleCauses (array of { cause: string, evidence: string, priority: "high"|"medium"|"low" }), missingEvidence (string[]), immediateChecks (string[]), limitations (string).',
    ].join('\n')

    const parts: Array<Record<string, unknown>> = [
      {
        text: JSON.stringify({
          cropName: payload.cropName ?? 'Unknown',
          symptoms: payload.symptoms ?? [],
          context: payload.context ?? {},
        }),
      },
    ]

    if (payload.imageBase64 && payload.imageMimeType) {
      parts.push({
        inlineData: {
          mimeType: payload.imageMimeType,
          data: payload.imageBase64,
        },
      })
    }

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
          contents: [{ role: 'user', parts }],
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

    return jsonResponse({
      model: MODEL_ID,
      analysisMethod: 'ai_assisted',
      result: JSON.parse(text),
    })
  } catch (err) {
    console.error('plant-diagnosis error:', err instanceof Error ? err.message : 'unknown')
    return jsonResponse({ error: 'Internal server error' }, 500)
  }
})
