'use client'

import type { Employee } from '@/lib/supabase/types'
import type { TeleworkStats } from '@/lib/calculations'
import { getStatusBgColor, getStatusColor } from '@/lib/calculations'
import { cn, formatTeleworkRate } from '@/lib/utils'
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react'

interface EmployeeWithStats extends Employee {
  stats: TeleworkStats
}

interface Props {
  employees: EmployeeWithStats[]
  onExportCSV?: () => void
}

function StatusIcon({ status }: { status: TeleworkStats['status'] }) {
  switch (status) {
    case 'ok': return <CheckCircle className="w-4 h-4 text-green-500" />
    case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />
    case 'danger': return <AlertTriangle className="w-4 h-4 text-orange-500" />
    case 'over_threshold': return <XCircle className="w-4 h-4 text-red-500" />
  }
}

function StatusBadge({ status }: { status: TeleworkStats['status'] }) {
  const labels = {
    ok: 'Conforme',
    warning: 'Avertissement',
    danger: 'Danger',
    over_threshold: 'Seuil dépassé',
  }
  const classes = {
    ok: 'bg-green-100 text-green-700',
    warning: 'bg-yellow-100 text-yellow-700',
    danger: 'bg-orange-100 text-orange-700',
    over_threshold: 'bg-red-100 text-red-700',
  }
  return (
    <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium', classes[status])}>
      {labels[status]}
    </span>
  )
}

export default function EmployeeTable({ employees, onExportCSV }: Props) {
  const over = employees.filter(e => e.stats.status === 'over_threshold')
  const danger = employees.filter(e => e.stats.status === 'danger')
  const warning = employees.filter(e => e.stats.status === 'warning')

  return (
    <div>
      {/* Summary alerts */}
      {(over.length > 0 || danger.length > 0) && (
        <div className="mb-6 space-y-3">
          {over.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-center gap-2 text-red-800 font-medium text-sm">
                <XCircle className="w-4 h-4" />
                {over.length} employé(s) ont dépassé le seuil de 40% — action immédiate requise
              </div>
              <p className="text-red-600 text-xs mt-1">
                {over.map(e => `${e.first_name} ${e.last_name}`).join(', ')}
              </p>
            </div>
          )}
          {danger.length > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
              <div className="flex items-center gap-2 text-orange-800 font-medium text-sm">
                <AlertTriangle className="w-4 h-4" />
                {danger.length} employé(s) approchent du seuil (≥38%) — surveillez de près
              </div>
            </div>
          )}
          {warning.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <div className="flex items-center gap-2 text-yellow-800 font-medium text-sm">
                <AlertTriangle className="w-4 h-4" />
                {warning.length} employé(s) à surveiller (≥30%) — {warning.map(e => `${e.first_name} ${e.last_name}`).join(', ')}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Table header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-900">
          {employees.length} frontalier(s) suivi(s)
        </h2>
        {onExportCSV && (
          <button
            onClick={onExportCSV}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
          >
            📥 Export AFC (CSV)
          </button>
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left py-3 px-4 text-gray-600 font-medium">Employé</th>
              <th className="text-center py-3 px-4 text-gray-600 font-medium">Télétravail</th>
              <th className="text-center py-3 px-4 text-gray-600 font-medium">Missions</th>
              <th className="text-center py-3 px-4 text-gray-600 font-medium">Taux AFC</th>
              <th className="text-center py-3 px-4 text-gray-600 font-medium">Jours restants</th>
              <th className="text-left py-3 px-4 text-gray-600 font-medium">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {employees.map((emp) => (
              <tr key={emp.id} className={cn(
                'hover:bg-gray-50 transition-colors',
                emp.stats.status === 'over_threshold' ? 'bg-red-50/50' :
                emp.stats.status === 'danger' ? 'bg-orange-50/30' : ''
              )}>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-sm">
                      {emp.first_name[0]}{emp.last_name[0]}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">
                        {emp.first_name} {emp.last_name}
                      </div>
                      <div className="text-xs text-gray-500">{emp.email}</div>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4 text-center">
                  <span className="font-medium">{emp.stats.teleworkDays}</span>
                  <span className="text-gray-400 text-xs"> j</span>
                </td>
                <td className="py-4 px-4 text-center">
                  <span className={cn(
                    'font-medium',
                    emp.stats.missionDays > 10 ? 'text-orange-600' : ''
                  )}>
                    {emp.stats.missionDays}
                  </span>
                  <span className="text-gray-400 text-xs"> / 10</span>
                </td>
                <td className="py-4 px-4 text-center">
                  {/* Mini progress bar */}
                  <div className="flex flex-col items-center gap-1">
                    <span className={cn('font-bold', getStatusColor(emp.stats.status))}>
                      {formatTeleworkRate(emp.stats.teleworkRate)}
                    </span>
                    <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full',
                          emp.stats.status === 'ok' ? 'bg-green-500' :
                          emp.stats.status === 'warning' ? 'bg-yellow-500' :
                          emp.stats.status === 'danger' ? 'bg-orange-500' : 'bg-red-600'
                        )}
                        style={{ width: `${Math.min(100, emp.stats.teleworkRate / 0.40 * 100)}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4 text-center">
                  <span className={cn('font-medium', getStatusColor(emp.stats.status))}>
                    {emp.stats.remainingTeleworkDays}
                  </span>
                  <span className="text-gray-400 text-xs"> j</span>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <StatusIcon status={emp.stats.status} />
                    <StatusBadge status={emp.stats.status} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {employees.map((emp) => (
          <div
            key={emp.id}
            className={cn(
              'border rounded-xl p-4',
              getStatusBgColor(emp.stats.status)
            )}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-sm">
                  {emp.first_name[0]}{emp.last_name[0]}
                </div>
                <div className="font-medium text-gray-900 text-sm">
                  {emp.first_name} {emp.last_name}
                </div>
              </div>
              <StatusBadge status={emp.stats.status} />
            </div>
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div>
                <div className="text-xs text-gray-500">Taux AFC</div>
                <div className={cn('font-bold', getStatusColor(emp.stats.status))}>
                  {formatTeleworkRate(emp.stats.teleworkRate)}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Télétravail</div>
                <div className="font-medium">{emp.stats.teleworkDays} j</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Restants</div>
                <div className={cn('font-medium', getStatusColor(emp.stats.status))}>
                  {emp.stats.remainingTeleworkDays} j
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
