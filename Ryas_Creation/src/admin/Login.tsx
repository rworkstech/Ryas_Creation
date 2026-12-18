import React, { useState } from 'react'
import { BiLockAlt } from 'react-icons/bi'
import { api } from './api'

function Login({ onSignedIn }: { onSignedIn: () => void | Promise<void> }): React.JSX.Element {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api('login', { method: 'POST', body: { password } })
      await onSignedIn()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setBusy(false)
    }
  }

  return (
    <main className="admin-login">
      <form className="admin-login-card" onSubmit={submit}>
        <img src="/assets/site/logo-trim.png" alt="Ryas Creation" />
        <h1>Admin sign in</h1>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            autoFocus
            required
          />
        </label>
        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn-primary" disabled={busy}>
          <BiLockAlt aria-hidden="true" /> {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <a href="/" className="admin-login-back">
          Back to the website
        </a>
      </form>
    </main>
  )
}

export default Login
