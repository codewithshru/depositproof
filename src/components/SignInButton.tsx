import { LogIn } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { Button, ErrorNote } from './ui'

export default function SignInButton() {
  const { signIn } = useAuth()
  const [error, setError] = useState('')

  return (
    <div className="space-y-3">
      <Button onClick={() => signIn().catch((e) => setError(e.message))}>
        <LogIn className="size-5" aria-hidden /> Continue with Google
      </Button>
      <ErrorNote>{error}</ErrorNote>
    </div>
  )
}
