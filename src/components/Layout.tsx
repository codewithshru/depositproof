import { LogOut, ShieldCheck } from 'lucide-react'
import { Link, Outlet } from 'react-router'
import { useAuth } from '../hooks/useAuth'

export default function Layout() {
  const { session, signOut } = useAuth()

  return (
    <div className="flex min-h-screen flex-col">
      <nav className="no-print mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-5">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold">
          <ShieldCheck className="size-6 text-forest" aria-hidden /> DepositProof
        </Link>
        {session && (
          <div className="flex items-center gap-4 text-sm font-semibold">
            <Link to="/properties" className="hover:text-forest">My properties</Link>
            <button type="button" onClick={() => signOut().catch((e) => alert(e.message))} className="flex items-center gap-1.5 text-muted hover:text-rust">
              <LogOut className="size-4" aria-hidden /> Sign out
            </button>
          </div>
        )}
      </nav>

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 pb-16">
        <Outlet />
      </main>

      <footer className="no-print mx-auto flex w-full max-w-5xl gap-4 border-t border-line px-5 py-6 text-sm text-muted">
        <span>DepositProof keeps a record. It is not legal advice.</span>
        <Link to="/privacy" className="ml-auto font-semibold hover:text-forest">Privacy</Link>
      </footer>
    </div>
  )
}
