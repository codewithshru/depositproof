import { ArrowRight, Camera, FileDown, Send } from 'lucide-react'
import { Link } from 'react-router'
import HeroScene from '../components/HeroScene'
import SignInButton from '../components/SignInButton'
import { buttonClass } from '../components/ui'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'

const steps = [
  { icon: Camera, title: 'Take photos', text: 'On the day you move in, photograph each room and tap a tag such as Scratch, Crack or Stain.' },
  { icon: Send, title: 'Send one link', text: 'Your landlord opens it on any phone, with no account, and agrees or disputes each photo.' },
  { icon: FileDown, title: 'Compare at move-out', text: 'Take the same shots again, see before and after side by side, and save it all as a PDF.' },
]

export default function Home() {
  const { session } = useAuth()

  return (
    <>
      <section className="grid items-center gap-8 py-8 lg:grid-cols-2 lg:py-16">
        <div className="rise space-y-6">
          <h1 className="text-4xl leading-tight font-semibold sm:text-6xl">Don't lose your deposit when you move out.</h1>
          <p className="max-w-md text-lg text-muted">
            Record how your rented home looked on day one. Your landlord confirms it, so nobody has to argue from memory later.
          </p>
          {!supabase ? (
            <p className="card max-w-md p-4 text-rust">Setup needed: add your Supabase keys to the .env file.</p>
          ) : session ? (
            <Link to="/properties" className={buttonClass()}>
              Open my properties <ArrowRight className="size-5" aria-hidden />
            </Link>
          ) : (
            <SignInButton />
          )}
        </div>
        <HeroScene />
      </section>

      <section className="space-y-6 py-8">
        <h2 className="text-3xl font-semibold">How it works</h2>
        <ol className="grid gap-5 sm:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="card lift rise space-y-3 p-6" style={{ animationDelay: `${index * 120}ms` }}>
              <Icon className="size-8 text-amber" aria-hidden />
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
