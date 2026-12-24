import { Outlet } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import SignInButton from './SignInButton'
import { Loading, PageTitle } from './ui'

export default function RequireAuth() {
  const { session, loading } = useAuth()
  if (loading) return <Loading />
  if (session) return <Outlet />

  return (
    <>
      <PageTitle title="Sign in to continue">
        {supabase ? 'Your records are private, so sign in to see them.' : 'Setup needed: add your Supabase keys to the .env file.'}
      </PageTitle>
      {supabase && <SignInButton />}
    </>
  )
}
