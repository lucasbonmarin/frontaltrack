import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { calculateTeleworkStats } from '@/lib/calculations'
import { getThisWeekDates } from '@/lib/utils'
import CheckinForm from '@/components/CheckinForm'
import TeleworkGauge from '@/components/TeleworkGauge'
import type { Checkin, CheckinLocation } from '@/lib/supabase/types'

export default async function CheckinPage() {
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) redirect('/login')

  // Get the employee record for this user
  const { data: employeeData, error: empError } = await supabase
    .from('employees')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (empError || !employeeData) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
          <p className="text-yellow-800 font-medium">Votre compte n&apos;est pas encore lié à un employé.</p>
          <p className="text-yellow-600 text-sm mt-1">Contactez votre RH pour obtenir une invitation.</p>
        </div>
      </div>
    )
  }

  const employee = employeeData
  const currentYear = new Date().getFullYear()
  const thisWeekDates = getThisWeekDates()

  // Get checkins for this year
  const { data: allCheckins } = await supabase
    .from('checkins')
    .select('*')
    .eq('employee_id', employee.id)
    .gte('date', `${currentYear}-01-01`)
    .lte('date', `${currentYear}-12-31`)

  const checkins: Checkin[] = allCheckins || []

  // Build existing checkins map for the week
  const existingCheckins: Record<string, CheckinLocation> = {}
  for (const c of checkins) {
    existingCheckins[c.date] = c.location as CheckinLocation
  }

  const stats = calculateTeleworkStats(checkins, currentYear, employee.total_annual_days)
  const today = new Date().toISOString().split('T')[0]
  const todayCheckin = existingCheckins[today]

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Bonjour, {employee.first_name} 👋
        </h1>
        <p className="text-gray-600 mt-1">
          Indiquez où vous travaillez aujourd&apos;hui
        </p>
      </div>

      {/* Today's status */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold text-gray-900">Aujourd&apos;hui</h2>
          {todayCheckin ? (
            <span className="text-sm text-green-600 font-medium">✅ Pointage enregistré</span>
          ) : (
            <span className="text-sm text-orange-600 font-medium">⏳ Pas encore pointé</span>
          )}
        </div>
        <p className="text-gray-500 text-sm">
          {new Date().toLocaleDateString('fr-FR', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
          })}
        </p>
      </div>

      {/* Telework gauge */}
      <TeleworkGauge stats={stats} />

      {/* Weekly check-in */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Pointage de la semaine
        </h2>
        <CheckinForm
          employeeId={employee.id}
          dates={thisWeekDates}
          existingCheckins={existingCheckins}
        />
      </div>

      {/* Info box */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
        <strong>Rappel AFC 2026 :</strong> Le télétravail depuis la France est limité à 40% de votre
        temps de travail annuel ({employee.total_annual_days} jours). Au-delà, la portion excédentaire
        sera imposée en France et non en Suisse. Vous avez encore{' '}
        <strong>{stats.remainingTeleworkDays} jours</strong> disponibles cette année.
      </div>
    </div>
  )
}
