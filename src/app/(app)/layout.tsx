import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()

  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) redirect('/login')

  // Check if user is an HR manager or an employee
  const { data: company } = await supabase
    .from('companies')
    .select('id, name')
    .eq('owner_id', user.id)
    .single()

  const isHR = !!company

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href={isHR ? '/dashboard' : '/checkin'} className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm font-bold">FT</span>
              </div>
              <span className="font-bold text-gray-900 hidden sm:block">FrontalTrack</span>
            </Link>

            {isHR ? (
              <div className="flex items-center gap-4 text-sm">
                <Link href="/dashboard" className="text-gray-600 hover:text-gray-900 font-medium">
                  Tableau de bord
                </Link>
                <Link href="/dashboard/employees" className="text-gray-600 hover:text-gray-900">
                  Employés
                </Link>
                <Link href="/dashboard/reports" className="text-gray-600 hover:text-gray-900">
                  Rapports AFC
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-4 text-sm">
                <Link href="/checkin" className="text-gray-600 hover:text-gray-900 font-medium">
                  Mon pointage
                </Link>
                <Link href="/checkin/history" className="text-gray-600 hover:text-gray-900">
                  Historique
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            {company && (
              <span className="text-xs text-gray-500 hidden md:block">{company.name}</span>
            )}
            <form action="/api/auth/signout" method="POST">
              <button
                type="submit"
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Déconnexion
              </button>
            </form>
          </div>
        </div>
      </nav>

      {/* Page content */}
      <main className="min-h-[calc(100vh-56px)]">
        {children}
      </main>
    </div>
  )
}
