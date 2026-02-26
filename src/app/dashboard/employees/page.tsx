import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function EmployeesPage() {
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) redirect('/login')

  const { data: company, error: companyError } = await supabase
    .from('companies')
    .select('*')
    .eq('owner_id', user.id)
    .single()

  if (companyError || !company) redirect('/dashboard')

  const { data: employees } = await supabase
    .from('employees')
    .select('*')
    .eq('company_id', company.id)
    .order('last_name', { ascending: true })

  const { data: invites } = await supabase
    .from('company_invites')
    .select('*')
    .eq('company_id', company.id)
    .is('accepted_at', null)
    .gt('expires_at', new Date().toISOString())

  const employeeList = employees || []
  const pendingInvites = invites || []

  const activeEmployees = employeeList.filter(e => !e.end_date)
  const linkedEmployees = activeEmployees.filter(e => e.user_id)
  const pendingSetup = activeEmployees.filter(e => !e.user_id)

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link href="/dashboard" className="hover:text-gray-700">Tableau de bord</Link>
            <span>/</span>
            <span className="text-gray-900">Frontaliers</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des frontaliers</h1>
          <p className="text-gray-600 mt-1">{company.name} — {activeEmployees.length} frontalier(s) actif(s)</p>
        </div>
        <Link
          href="/dashboard/employees/new"
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          + Inviter un frontalier
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="text-2xl font-bold text-gray-900">{activeEmployees.length}</div>
          <div className="text-sm text-gray-600 mt-1">Frontaliers actifs</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="text-2xl font-bold text-green-600">{linkedEmployees.length}</div>
          <div className="text-sm text-gray-600 mt-1">Comptes activés</div>
        </div>
        <div className={`border rounded-xl p-5 ${pendingSetup.length > 0 ? 'bg-orange-50 border-orange-200' : 'bg-white border-gray-200'}`}>
          <div className={`text-2xl font-bold ${pendingSetup.length > 0 ? 'text-orange-600' : 'text-gray-900'}`}>
            {pendingSetup.length}
          </div>
          <div className="text-sm text-gray-600 mt-1">En attente d&apos;activation</div>
        </div>
      </div>

      {/* Pending invites banner */}
      {pendingInvites.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <div className="flex items-center gap-2">
            <span className="text-yellow-600">⏳</span>
            <span className="text-sm text-yellow-800 font-medium">
              {pendingInvites.length} invitation(s) en attente de réponse
            </span>
          </div>
          <div className="mt-2 space-y-1">
            {pendingInvites.map(invite => (
              <div key={invite.id} className="flex items-center justify-between text-xs text-yellow-700">
                <span>{invite.email}</span>
                <span>Expire le {new Date(invite.expires_at).toLocaleDateString('fr-FR')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Employee table */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        {activeEmployees.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">👥</div>
            <h3 className="font-semibold text-gray-900 mb-2">Aucun frontalier enregistré</h3>
            <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
              Ajoutez vos employés domiciliés en France pour commencer le suivi du télétravail AFC.
            </p>
            <Link
              href="/dashboard/employees/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors text-sm"
            >
              + Inviter un premier frontalier
            </Link>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">Employé</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">Email</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">Début</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">Jours contractuels</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">Statut compte</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {activeEmployees.map(emp => (
                <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-sm font-semibold">
                        {emp.first_name[0]}{emp.last_name[0]}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{emp.first_name} {emp.last_name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{emp.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(emp.start_date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{emp.total_annual_days} j/an</td>
                  <td className="px-6 py-4">
                    {emp.user_id ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 px-2.5 py-1 rounded-full">
                        ✅ Actif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-orange-700 bg-orange-50 px-2.5 py-1 rounded-full">
                        ⏳ En attente
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {!emp.user_id && (
                      <ResendInviteButton employeeId={emp.id} email={emp.email} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Archived */}
      {employeeList.filter(e => e.end_date).length > 0 && (
        <div>
          <h2 className="text-sm font-medium text-gray-500 mb-3">Employés archivés</h2>
          <div className="bg-gray-50 border border-gray-200 rounded-xl divide-y divide-gray-200">
            {employeeList.filter(e => e.end_date).map(emp => (
              <div key={emp.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <span className="text-sm font-medium text-gray-500">{emp.first_name} {emp.last_name}</span>
                  <span className="text-xs text-gray-400 ml-2">— {emp.email}</span>
                </div>
                <span className="text-xs text-gray-400">
                  Fin : {new Date(emp.end_date!).toLocaleDateString('fr-FR')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Client component for resend invite button
function ResendInviteButton({ employeeId, email }: { employeeId: string; email: string }) {
  return (
    <form action="/api/employees/resend-invite" method="POST">
      <input type="hidden" name="employee_id" value={employeeId} />
      <input type="hidden" name="email" value={email} />
      <button
        type="submit"
        className="text-xs text-blue-600 hover:text-blue-800 font-medium"
      >
        Renvoyer invitation
      </button>
    </form>
  )
}
