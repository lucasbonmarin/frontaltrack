'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

type PageState = 'validating' | 'form' | 'loading' | 'success' | 'error' | 'invalid'

function JoinPageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token')
  const email = searchParams.get('email') || ''

  const [state, setState] = useState<PageState>('validating')
  const [errorMsg, setErrorMsg] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [employeeName, setEmployeeName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  useEffect(() => {
    if (!token || !email) {
      setState('invalid')
      return
    }
    validateToken()
  }, [token, email]) // eslint-disable-line

  async function validateToken() {
    try {
      const res = await fetch(`/api/join/validate?token=${token}&email=${encodeURIComponent(email)}`)
      const data = await res.json()

      if (!res.ok) {
        setState('invalid')
        setErrorMsg(data.error || 'Invitation invalide ou expirée')
        return
      }

      setCompanyName(data.company_name)
      setEmployeeName(data.employee_name)
      setState('form')
    } catch {
      setState('invalid')
      setErrorMsg('Erreur de validation — veuillez réessayer')
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (password !== confirmPassword) {
      setErrorMsg('Les mots de passe ne correspondent pas')
      return
    }

    if (password.length < 8) {
      setErrorMsg('Le mot de passe doit comporter au moins 8 caractères')
      return
    }

    setState('loading')
    setErrorMsg('')

    try {
      const res = await fetch('/api/join/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setErrorMsg(data.error || 'Erreur lors de la création du compte')
        setState('form')
        return
      }

      // Sign in automatically
      const supabase = createClient()
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })

      if (signInError) {
        setState('success')
        return
      }

      setState('success')
      setTimeout(() => router.push('/checkin'), 2000)

    } catch {
      setErrorMsg('Erreur réseau — veuillez réessayer')
      setState('form')
    }
  }

  if (state === 'validating') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Vérification de votre invitation...</p>
        </div>
      </div>
    )
  }

  if (state === 'invalid') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="text-6xl mb-6">⚠️</div>
          <h1 className="text-xl font-bold text-gray-900 mb-3">Invitation invalide</h1>
          <p className="text-gray-600 mb-2">
            {errorMsg || 'Ce lien d\'invitation est expiré ou invalide.'}
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Contactez votre responsable RH pour recevoir une nouvelle invitation.
          </p>
          <Link href="/" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            Retour à l&apos;accueil →
          </Link>
        </div>
      </div>
    )
  }

  if (state === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="text-6xl mb-6">🎉</div>
          <h1 className="text-xl font-bold text-gray-900 mb-3">Compte activé !</h1>
          <p className="text-gray-600 mb-2">
            Bienvenue sur FrontalTrack, <strong>{employeeName}</strong> !
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Vous pouvez maintenant pointer vos journées de télétravail. Redirection en cours...
          </p>
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-4xl mb-4">🇫🇷🤝🇨🇭</div>
          <h1 className="text-2xl font-bold text-gray-900">Activez votre compte</h1>
          <p className="text-gray-600 mt-2">
            <strong>{companyName}</strong> vous invite à rejoindre FrontalTrack
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
          {/* Welcome info */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                {employeeName.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <div className="font-medium text-blue-900 text-sm">{employeeName}</div>
                <div className="text-xs text-blue-700">{email}</div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Choisissez un mot de passe *
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength={8}
                placeholder="Minimum 8 caractères"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Confirmez le mot de passe *
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
                placeholder="Retapez votre mot de passe"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {errorMsg && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
                ❌ {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={state === 'loading'}
              className="w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 mt-2"
            >
              {state === 'loading' ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Activation...
                </>
              ) : (
                '✅ Activer mon compte'
              )}
            </button>
          </form>

          <p className="text-xs text-gray-400 text-center mt-5">
            En activant votre compte, vous acceptez que vos jours de télétravail
            soient suivis conformément à la CDI franco-suisse du 01/01/2026.
          </p>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Déjà un compte ?{' '}
          <Link href={`/login?email=${encodeURIComponent(email)}`} className="text-blue-600 hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  )
}

export default function JoinPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <JoinPageContent />
    </Suspense>
  )
}
