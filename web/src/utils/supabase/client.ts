import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost.supabase'
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder'

    // If the user hasn't replaced the placeholder yet, use a dummy valid URL to prevent crash
    const safeUrl = url.includes('your_supabase_url_here') ? 'https://placeholder.supabase.co' : url

    return createBrowserClient(safeUrl, key)
}
