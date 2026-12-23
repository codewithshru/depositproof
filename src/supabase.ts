import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// null until the keys are added to .env, so the app can say so instead of crashing
export const supabase = url && key ? createClient(url, key) : null
