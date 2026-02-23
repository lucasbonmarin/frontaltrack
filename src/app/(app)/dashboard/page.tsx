import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { calculateTeleworkStats, generateAFCReport } from '@/lib/calculations'
import EmployeeTable from '@/components/EmployeeTable'
import type { Checkin } from '@/lib/supabase/types'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) redirect('/login')

  // Get the company managed by this user
  const { data: company, error: companyError } = await supabase
    .from('companies')
    .select('*')
    .eq('owner_id', user.id)
    .single()

  if (companyError || !company) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
          <p className="text-yellow-800 font-medium">Aucune entreprise trouvée pour votre compte.</p>
          <p className="text-yellow-600 text-sm mt-1">
            Créez votre entreprise pour commencer à gérer vos frontaliers.
          </p>
        </div>
      </div>
    )
  }

  const currentYear = new Date().getFullYear()

  // Get all employees for this company
  const { data: employees } = await supabase
    .from('employees')
    .select('*')
    .eq('company_id', company.id)
    .is('end_date', null)

  const employeeList = employees || []

  // Get all checkins for this year for all employees
  const employeeIds = employeeList.map(e => e.id)
  let allCheckins: Checkin[] = []

  if (employeeIds.length > 0) {
    const { data: checkins } = await supabase
      .from('checkins')
      .select('*')
      .in('employee_id', employeeIds)
      .gte('date', `${currentYear}-01-01`)
      .lte('date', `${currentYear}-12-31`)

    allCheckins = checkins || []
  }

  // Group checkins by employee
  const checkinsByEmployee: Record<string, Checkin[]> = {}
  for (const checkin of allCheckins) {
    if (!checkinsByEmployee[checkin.employee_id]) {
      checkinsByEmployee[checkin.employee_id] = []
    }
    checkinsByEmployee[checkin.employee_id].push(checkin)
  }

  // Compute stats for each employee
  const employeesWithStats = employeeList.map(emp => ({
    ...emp,
    stats: calculateTeleworkStats(
      checkinsByEmployee[emp.id] || [],
      currentYear,
      emp.total_annual_days
    ),
  }))

  // Sort: over_threshold → danger → warning → ok
  const statusOrder = { over_threshold: 0, danger: 1, warning: 2, ok: 3 }
  employeesWithStats.sort((a, b) => statusOrder[a.stats.status] - statusOrder[b.stats.status])

  // Summary stats
  const totalEmployees = employeesWithStats.length
  const atRisk = employeesWithStats.filter(e =>
    e.stats.status === 'danger' || e.stats.status === 'over_threshold'
  ).length
  const avgRate = totalEmployees > 0
    ? employeesWithStats.reduce((sum, e) => sum + e.stats.teleworkRate, 0) / totalEmployees
    : 0

  const checkedToday = allCheckins.filter(c =>
    c.date === new Date().toISOString().split('T')[0]
  ).map(c => c.employee_id)
  const checkedTodayCount = new Set(checkedToday).size

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tableau de bord RH</h1>
          <p className="text-gray-600 mt-1">{company.name} — Suivi télétravail {currentYear}</p>
        </div>
        <div className="flex gap-3">
          <a
            href={`/api/export/afc?year=${currentYear}`}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            📥 Export AFC CSV
          </a>
          <a
            href="/dashboard/employees/new"
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            + Ajouter un frontalier
          </a>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="text-2xl font-bold text-gray-900">{totalEmployees}</div>
          <div className="text-sm text-gray-600 mt-1">Frontaliers suivis</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="text-2xl font-bold text-gray-900">
            {(avgRate * 100).toFixed(1)}%
          </div>
          <div className="text-sm text-gray-600 mt-1">Taux moyen télétravail</div>
        </div>
        <div className={`border rounded-xl p-5 ${atRisk > 0 ? 'bg-red-50 border-red-200' : 'bg-white border-gray-200'}`}>
          <div className={`text-2xl font-bold ${atRisk > 0 ? 'text-red-600' : 'text-gray-900'}`}>
            {atRisk}
          </div>
          <div className="text-sm text-gray-600 mt-1">Employé(s) à risque</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="text-2xl font-bold text-gray-900">
            {checkedTodayCount} / {totalEmployees}
          </div>
          <div className="text-sm text-gray-600 mt-1">Pointages aujourd&apos;hui</div>
        </div>
      </div>

      {/* Employee table */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        {employeesWithStats.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">👥</div>
            <h3 className="font-semibold text-gray-900 mb-2">Aucun frontalier encore ajouté</h3>
            <p className="text-gray-500 text-sm mb-4">
              Ajoutez vos employés domiciliés en France pour commencer le suivi.
            </p>
            <a
              href="/dashboard/employees/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors text-sm"
            >
              + Ajouter un premier frontalier
            </a>
          </div>
        ) : (
          <EmployeeTable employees={employeesWithStats} />
        )}
      </div>

      {/* AFC Reminder */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
        <h3 className="font-semibold text-blue-900 mb-1">📅 Rappel déclaration AFC</h3>
        <p className="text-blue-800 text-sm">
          La première déclaration du taux de télétravail à l&apos;AFC Genève devra être effectuée en{' '}
          <strong>janvier 2027</strong> pour l&apos;année fiscale 2026.
          Utilisez le bouton &ldquo;Export AFC CSV&rdquo; pour générer le rapport conforme.
        </p>
        <a
          href="https://www.ge.ch/imposition-du-teletravail-personnes-frontalieres/obligations-employeur-matiere-teletravail"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block mt-2 text-blue-600 hover:text-blue-800 text-xs underline"
        >
          Lire les obligations officielles (ge.ch) →
        </a>
      </div>
    </div>
  )
}
