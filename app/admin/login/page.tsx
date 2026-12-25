'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Lock, ShieldCheck, AlertTriangle } from 'lucide-react'
import '../admin.css'

interface StatusResponse {
  dbConfigured: boolean
  dbConnected: boolean
  dbName: string
  needsSetup: boolean
  canLoginPreview?: boolean
  session: { email: string; name: string } | null
  dbError?: string
}

export default function AdminLoginPage() {
  const router = useRouter()
  const [status, setStatus] = useState<StatusResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('Vishavnath')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((data: StatusResponse) => {
        setStatus(data)
        if (data.session) {
          router.replace('/admin')
        }
      })
      .catch(() => setError('Could not reach admin status endpoint.'))
      .finally(() => setLoading(false))
  }, [router])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const endpoint = status?.needsSetup ? '/api/auth/setup' : '/api/auth/login'
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(status?.needsSetup ? { name, email, password } : { email, password }),
      })
      const json = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok) {
        setError(json.error || 'Authentication failed.')
        return
      }
      router.replace('/admin')
      router.refresh()
    } catch {
      setError('Network error while authenticating.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <img src="/v.svg" width="32" height="30" alt="" />
          <span>Vishavnath Admin</span>
        </div>

        {loading ? (
          <p className="lead">Checking MongoDB &amp; session status…</p>
        ) : (
          <>
            <small>{status?.needsSetup ? 'First-Time Setup' : 'Protected Workspace'}</small>
            <h1>{status?.needsSetup ? 'Create Admin Account' : 'Sign in to Dashboard'}</h1>
            <p className="lead">
              {status?.dbConnected
                ? `Manage Vishavnath’s dynamic portfolio backed by MongoDB (${status.dbName}). Password verification uses bcrypt.`
                : `Sign in to preview and manage the portfolio dashboard. Password verification uses bcrypt.`}
            </p>

            {!status?.dbConnected && (
              <div className="adm-banner warn" style={{ marginBottom: 18 }}>
                <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Preview Mode:</strong> MongoDB Atlas isn’t connected yet. Replace{' '}
                  <code>&lt;db_password&gt;</code> in <code>.env.local</code> and restart the
                  server to save edits permanently into <code>{status?.dbName}</code>.
                </div>
              </div>
            )}

            {error && <div className="auth-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              {status?.needsSetup && (
                <div className="adm-field">
                  <label className="adm-label">Admin Name</label>
                  <input
                    className="adm-input"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}

              <div className="adm-field">
                <label className="adm-label">Email Address</label>
                <input
                  className="adm-input"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email"
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Password</label>
                <input
                  className="adm-input"
                  type="password"
                  required
                  autoComplete="current-password"
                  minLength={status?.needsSetup ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                />
              </div>

              <button
                type="submit"
                className="adm-btn primary"
                style={{ width: '100%', marginTop: 8, padding: '13px 18px' }}
                disabled={submitting}
              >
                {status?.needsSetup ? <ShieldCheck size={16} /> : <Lock size={16} />}
                {submitting
                  ? 'Verifying…'
                  : status?.needsSetup
                  ? 'Create Admin & Seed Database'
                  : 'Sign In Securely'}
              </button>
            </form>
          </>
        )}

        <div className="auth-footer">
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ArrowLeft size={14} /> Back to Portfolio
          </Link>
          <span>{status?.dbName || 'vishavnath_portfolio'}</span>
        </div>
      </div>
    </div>
  )
}
