/**
 * Centralized public browser environment configuration.
 *
 * SECURITY RULE: Only public configuration intended for browsers may use the
 * VITE_ prefix. Private secrets such as GEMINI_API_KEY or Supabase service-role
 * keys MUST stay strictly in server-side Edge Function secrets.
 */

export type AppRuntimeMode = 'local_demo' | 'cloud_connected'

function readEnv(key: string): string {
  const value = (import.meta.env as Record<string, unknown>)[key]
  return typeof value === 'string' ? value.trim() : ''
}

export const env = {
  supabaseUrl: readEnv('VITE_SUPABASE_URL'),
  supabaseAnonKey: readEnv('VITE_SUPABASE_ANON_KEY'),
  assistantApiUrl: readEnv('VITE_ASSISTANT_API_URL'),
  appEnv: readEnv('VITE_APP_ENV') || 'development',
} as const

export function isSupabaseConfigured(): boolean {
  return Boolean(
    env.supabaseUrl &&
      env.supabaseAnonKey &&
      /^https:\/\/.+/i.test(env.supabaseUrl),
  )
}

export function isLiveAiConfigured(): boolean {
  return isSupabaseConfigured() || Boolean(env.assistantApiUrl)
}

export function getAppRuntimeMode(): AppRuntimeMode {
  return isSupabaseConfigured() ? 'cloud_connected' : 'local_demo'
}
