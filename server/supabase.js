import { createServerClient } from '@supabase/ssr'
import 'dotenv/config'

// Creates a per-request Supabase client using HTTP-only cookies
export function createSupabaseServerClient(req, res) {
  const supabaseUrl = process.env.SUPABASE_URL
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in environment')
  }

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(name) {
        return req.cookies?.[name]
      },
      set(name, value, options) {
        res.cookie(name, value, { ...options, httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' })
      },
      remove(name, options) {
        res.clearCookie(name, { ...options, httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' })
      },
    },
  })
}
