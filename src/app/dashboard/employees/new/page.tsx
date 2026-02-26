'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

type FormState = 'idle' | 'loading' | 'success' | 'error'

export default function NewEmployeePage() {
  const router = useRouter()
  const [state, setState] = useState<FormState>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [employeeName, setEmployeeName] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setState('loading')
    setErrorMsg('')

    const form = e.currentTarget
    const data = {
      first_name: (form.elements.namedItem('first_name') as HTMLInputElement).value.trim(),
      last_name: (form.elements.namedItem('last_name') as HTMLInputElement).value.trim(),
      email: (form.elements.namedItem('email') as HTMLInputElement).value.trim(),
      start_date: (form.elements.namedItem('start_date') as HTMLInputElement).value,
      total_annual_days: parseInt((form.elements.namedItem('total_annual_days') as HTMLInputElement).value),
    }

    setEmployeeName(`${data.first_name} ${data.last_name}`)

    try {
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await res.json()

      if (!res.ok) {
        setErrorMsg(result.error || 'Une erreur est survenue')
        setState('error')
        return
      }

      setState('success')
    } catch {
      setErrorMsg('Erreur réseau — veuillez réessayer')
      setState('error')
    }
  }

  if (state === 'success') {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-6">🎉</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">Invitation envoyée !</h1>
        <p className="text-gray-600 mb-2">
          <strong>{employeeName}</strong> va recevoir un email avec un lien pour activer son compte.
        </p>
        <p className="text-sm text-gray-500 mb-8">
          Dès qu&apos;il/elle aura cliqué sur le lien, son compte sera activé et il/elle pourra commencer à pointer ses journées.
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => {
              setState('idle')
              setEmployeeName('')
              setErrorMsg('')
            }}
            className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            + Inviter un autre
          </button>
          <button
            onClick={() => router.push('/dashboard/employees')}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Voir la liste
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/dashboard" className="hover:text-gray-700">Tableau de bord</Link>
        <span>/</span>
        <Link href="/dashboard/employees" className="hover:text-gray-700">Frontaliers</Link>
        <span>/</span>
        <span className="text-gray-900">Inviter</span>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-8">
        <div className="mb-8">
          <h1 className="text-xl font-bold text-gray-900">Inviter un frontalier</h1>
          <p className="text-gray-600 text-sm mt-2">
            L&apos;employé recevra un email pour activer son compte et commencer à pointer ses journées.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="first_name" className="block text-sm font-medium text-gray-700 mb-1.5">
                Prénom *
              </label>
              <input
                type="text"
                id="first_name"
                name="first_name"
                required
                placeholder="Jean"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="last_name" className="block text-sm font-medium text-gray-700 mb-1.5">
                Nom *
              </label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                required
                placeholder="Dupont"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
              Email professionnel *
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              placeholder="jean.dupont@entreprise.ch"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-400 mt-1">
              L&apos;invitation sera envoyée à cette adresse
            </p>
          </div>

          {/* Start date */}
          <div>
            <label htmlFor="start_date" className="block text-sm font-medium text-gray-700 mb-1.5">
              Date de début de suivi *
            </label>
            <input
              type="date"
              id="start_date"
              name="start_date"
              required
              defaultValue="2026-01-01"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-400 mt-1">
              Rétroactif possible — la CDI franco-suisse s&apos;applique depuis le 01/01/2026
            </p>
          </div>

          {/* Annual days */}
          <div>
            <label htmlFor="total_annual_days" className="block text-sm font-medium text-gray-700 mb-1.5">
              Jours ouvrés contractuels par an
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                id="total_annual_days"
                name="total_annual_days"
                min={100}
                max={260}
                defaultValue={220}
                required
                className="w-32 px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <span className="text-sm text-gray-500">jours/an (standard : 220)</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Utilisé pour calculer le taux de télétravail AFC (seuil 40%)
            </p>
          </div>

          {/* Error */}
          {state === 'error' && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
              ❌ {errorMsg}
            </div>
          )}

          {/* AFC info box */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-800">
            <strong>📋 Rappel légal :</strong> Depuis le 01/01/2026, la CDI franco-suisse impose
            aux employeurs de suivre et déclarer les jours de télétravail de leurs frontaliers français.
            Seuil maximal : <strong>40% du temps annuel</strong> depuis la France.
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <Link
              href="/dashboard/employees"
              className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors text-center"
            >
              Annuler
            </Link>
            <button
              type="submit"
              disabled={state === 'loading'}
              className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {state === 'loading' ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Envoi en cours...
                </>
              ) : (
                '📧 Envoyer l\'invitation'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
