'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { CheckinLocation } from '@/lib/supabase/types'
import { cn, getDayLabel } from '@/lib/utils'

interface CheckinOption {
  value: CheckinLocation
  label: string
  emoji: string
  desc: string
  color: string
  bgColor: string
  borderColor: string
}

const CHECKIN_OPTIONS: CheckinOption[] = [
  {
    value: 'bureau',
    label: 'Bureau en Suisse',
    emoji: '🏢',
    desc: 'Présent dans les locaux ou déplacement en Suisse',
    color: 'text-blue-700',
    bgColor: 'bg-blue-50 hover:bg-blue-100',
    borderColor: 'border-blue-300',
  },
  {
    value: 'teletravail',
    label: 'Télétravail depuis la France',
    emoji: '🏠',
    desc: 'Travail depuis votre domicile ou tout lieu en France',
    color: 'text-green-700',
    bgColor: 'bg-green-50 hover:bg-green-100',
    borderColor: 'border-green-300',
  },
  {
    value: 'mission_hors_suisse',
    label: 'Mission hors Suisse',
    emoji: '✈️',
    desc: 'Déplacement professionnel hors Suisse (max 10 jours/an dans le seuil 40%)',
    color: 'text-orange-700',
    bgColor: 'bg-orange-50 hover:bg-orange-100',
    borderColor: 'border-orange-300',
  },
  {
    value: 'conge',
    label: 'Congé',
    emoji: '🌴',
    desc: 'Congé payé, RTT, pont',
    color: 'text-purple-700',
    bgColor: 'bg-purple-50 hover:bg-purple-100',
    borderColor: 'border-purple-300',
  },
  {
    value: 'maladie',
    label: 'Maladie / Arrêt',
    emoji: '🤒',
    desc: 'Arrêt maladie ou absence médicale',
    color: 'text-gray-700',
    bgColor: 'bg-gray-50 hover:bg-gray-100',
    borderColor: 'border-gray-300',
  },
]

interface Props {
  employeeId: string
  dates: string[]  // list of dates to check-in (today or week)
  existingCheckins: Record<string, CheckinLocation>  // date -> location
  onSaved?: () => void
}

export default function CheckinForm({ employeeId, dates, existingCheckins, onSaved }: Props) {
  const [checkins, setCheckins] = useState<Record<string, CheckinLocation>>(existingCheckins)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const today = new Date().toISOString().split('T')[0]

  const handleSelect = (date: string, location: CheckinLocation) => {
    setCheckins(prev => ({ ...prev, [date]: location }))
    setSaved(false)
  }

  const handleSave = async () => {
    setSaving(true)
    setError(null)

    try {
      const supabase = createClient()
      const upserts = Object.entries(checkins).map(([date, location]) => ({
        employee_id: employeeId,
        date,
        location,
      }))

      const { error: upsertError } = await supabase
        .from('checkins')
        .upsert(upserts, { onConflict: 'employee_id,date' })

      if (upsertError) throw upsertError

      setSaved(true)
      onSaved?.()
    } catch (e) {
      setError('Erreur lors de la sauvegarde. Veuillez réessayer.')
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  const hasChanges = JSON.stringify(checkins) !== JSON.stringify(existingCheckins)

  return (
    <div className="space-y-6">
      {dates.map((date) => {
        const isToday = date === today
        const selected = checkins[date]

        return (
          <div
            key={date}
            className={cn(
              'border rounded-2xl p-6',
              isToday ? 'border-blue-200 bg-blue-50/30' : 'border-gray-200 bg-white'
            )}
          >
            <div className="flex items-center gap-2 mb-4">
              <h3 className="font-semibold text-gray-900 capitalize">
                {getDayLabel(date)}
              </h3>
              {isToday && (
                <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full">
                  Aujourd&apos;hui
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {CHECKIN_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleSelect(date, option.value)}
                  className={cn(
                    'flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all',
                    selected === option.value
                      ? `${option.bgColor} ${option.borderColor} ring-2 ring-offset-1`
                      : 'border-gray-100 hover:border-gray-300 bg-white hover:bg-gray-50',
                    selected === option.value ? 'ring-current' : ''
                  )}
                >
                  <span className="text-2xl shrink-0">{option.emoji}</span>
                  <div>
                    <div className={cn(
                      'font-medium text-sm',
                      selected === option.value ? option.color : 'text-gray-800'
                    )}>
                      {option.label}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">{option.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )
      })}

      {/* Save button */}
      <div className="flex items-center justify-between pt-2">
        {error && (
          <p className="text-red-600 text-sm">{error}</p>
        )}
        {saved && !hasChanges && (
          <p className="text-green-600 text-sm flex items-center gap-1">
            ✅ Pointage sauvegardé !
          </p>
        )}
        {!error && !saved && <div />}

        <button
          onClick={handleSave}
          disabled={saving || !hasChanges}
          className={cn(
            'px-6 py-3 rounded-xl font-semibold text-sm transition-colors ml-auto',
            hasChanges
              ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          )}
        >
          {saving ? 'Sauvegarde...' : 'Sauvegarder le pointage'}
        </button>
      </div>
    </div>
  )
}
