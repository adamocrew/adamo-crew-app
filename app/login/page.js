'use client'
import { createClient } from '../../lib/supabase'
import { useState } from 'react'

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  async function signInWithGoogle() {
    setLoading(true)
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  return (
    <div style={styles.bg}>
      <div style={styles.card}>
        <div style={styles.logoWrap}>
          <div style={styles.logo}>AC</div>
          <div>
            <div style={styles.brand}>Adamo Crew</div>
            <div style={styles.sub}>Training platform</div>
          </div>
        </div>

        <div style={styles.divider} />

        <div style={styles.welcome}>Welcome back</div>
        <div style={styles.desc}>Sign in to access your training plan</div>

        <button
          onClick={signInWithGoogle}
          disabled={loading}
          style={styles.googleBtn}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" style={{ marginRight: 10, flexShrink: 0 }}>
            <path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.18z"/>
            <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2.04a4.8 4.8 0 0 1-7.18-2.54H1.83v2.07A8 8 0 0 0 8.98 17z"/>
            <path fill="#FBBC05" d="M4.5 10.48A4.8 4.8 0 0 1 4.5 7.5V5.43H1.83a8 8 0 0 0 0 7.14z"/>
            <path fill="#EA4335" d="M8.98 3.58c1.32 0 2.5.45 3.44 1.35l2.54-2.54A8 8 0 0 0 1.83 5.43L4.5 7.5a4.77 4.77 0 0 1 4.48-3.92z"/>
          </svg>
          {loading ? 'Signing in...' : 'Continue with Google'}
        </button>

        <div style={styles.footer}>
          Adamo Crew · Valle de Bravo
        </div>
      </div>
    </div>
  )
}

const styles = {
  bg: {
    minHeight: '100vh',
    background: '#f8f7f4',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
  },
  card: {
    background: '#fff',
    borderRadius: '16px',
    border: '1px solid #e2e0d8',
    padding: '32px',
    width: '100%',
    maxWidth: '380px',
  },
  logoWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '24px',
  },
  logo: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    background: '#D85A30',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontSize: '13px',
    fontWeight: '700',
    flexShrink: 0,
  },
  brand: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#1a1a18',
  },
  sub: {
    fontSize: '12px',
    color: '#9e9b92',
    marginTop: '2px',
  },
  divider: {
    height: '1px',
    background: '#e2e0d8',
    marginBottom: '24px',
  },
  welcome: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#1a1a18',
    marginBottom: '6px',
  },
  desc: {
    fontSize: '13px',
    color: '#6b6960',
    marginBottom: '24px',
    lineHeight: '1.5',
  },
  googleBtn: {
    width: '100%',
    padding: '12px 16px',
    borderRadius: '10px',
    border: '1px solid #e2e0d8',
    background: '#fff',
    color: '#1a1a18',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background 0.15s',
    marginBottom: '16px',
  },
  footer: {
    textAlign: 'center',
    fontSize: '11px',
    color: '#9e9b92',
    marginTop: '8px',
  },
}
