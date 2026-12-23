import type { Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

const button =
  'w-full rounded-lg bg-emerald-700 px-4 py-3 font-medium text-white hover:bg-emerald-800'

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(supabase !== null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function signIn() {
    setError('')
    const result = await supabase!.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })
    if (result.error) setError('Sign-in did not work. Please try again.')
  }

  async function signOut() {
    setError('')
    const result = await supabase!.auth.signOut()
    if (result.error) setError('Sign-out did not work. Please try again.')
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-6 text-center">
      <h1 className="text-3xl font-bold text-slate-900">DepositProof</h1>
      <p className="text-lg text-slate-600">Don't lose your deposit when you move out.</p>

      {!supabase ? (
        <p className="rounded-lg bg-amber-50 p-4 text-amber-900">
          Setup needed: add your Supabase keys to the .env file.
        </p>
      ) : loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : session ? (
        <>
          <p className="text-slate-700">Signed in as {session.user.email}</p>
          <button className={button} onClick={signOut}>
            Sign out
          </button>
        </>
      ) : (
        <button className={button} onClick={signIn}>
          Continue with Google
        </button>
      )}

      {error && <p role="alert" className="text-red-700">{error}</p>}
    </main>
  )
}
