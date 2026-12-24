import type { Session } from '@supabase/supabase-js'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'

interface Auth {
  session: Session | null
  loading: boolean
  signIn: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<Auth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(supabase !== null)

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function signIn() {
    const { error } = await supabase!.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/properties` },
    })
    if (error) throw new Error('Sign-in did not work. Please try again.')
  }

  async function signOut() {
    const { error } = await supabase!.auth.signOut()
    if (error) throw new Error('Sign-out did not work. Please try again.')
  }

  return <AuthContext value={{ session, loading, signIn, signOut }}>{children}</AuthContext>
}

export const useAuth = () => useContext(AuthContext)!
