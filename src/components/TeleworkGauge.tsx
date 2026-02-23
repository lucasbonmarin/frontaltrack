'use client'

import type { TeleworkStats } from '@/lib/calculations'
import { getStatusColor, getStatusBgColor } from '@/lib/calculations'
import { cn } from '@/lib/utils'

interface Props {
  stats: TeleworkStats
  showDetails?: boolean
}

export default function TeleworkGauge({ stats, showDetails = true }: Props) {
  const percentage = Math.min(100, stats.teleworkRate * 100)
  const warningPct = 30
  const dangerPct = 38
  const limitPct = 40

  return (
    <div className={cn('border rounded-2xl p-6', getStatusBgColor(stats.status))}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-gray-900">Compteur télétravail {stats.year}</h3>
          <p className="text-sm text-gray-600 mt-0.5">
            Obligation AFC — seuil maximal : 40%
          </p>
        </div>
        <div className={cn('text-3xl font-bold', getStatusColor(stats.status))}>
          {(stats.teleworkRate * 100).toFixed(1)}%
        </div>
      </div>

      {/* Progress bar */}
      <div className="relative mb-6">
        <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
          {/* OK zone (0-30%) */}
          <div
            className="absolute h-4 bg-green-400 rounded-l-full"
            style={{ width: `${Math.min(percentage, warningPct)}%` }}
          />
          {/* Warning zone (30-38%) */}
          {percentage > warningPct && (
            <div
              className="absolute h-4 bg-yellow-400"
              style={{
                left: `${warningPct}%`,
                width: `${Math.min(percentage - warningPct, dangerPct - warningPct)}%`
              }}
            />
          )}
          {/* Danger zone (38-40%) */}
          {percentage > dangerPct && (
            <div
              className="absolute h-4 bg-orange-500"
              style={{
                left: `${dangerPct}%`,
                width: `${Math.min(percentage - dangerPct, limitPct - dangerPct)}%`
              }}
            />
          )}
          {/* Over limit (>40%) */}
          {percentage > limitPct && (
            <div
              className="absolute h-4 bg-red-600"
              style={{
                left: `${limitPct}%`,
                width: `${percentage - limitPct}%`
              }}
            />
          )}
        </div>

        {/* Threshold marker */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-red-500"
          style={{ left: `${limitPct}%` }}
        >
          <div className="absolute -top-5 -translate-x-1/2 text-xs font-medium text-red-500 whitespace-nowrap">
            40%
          </div>
        </div>
      </div>

      {/* Status message */}
      <div className={cn('text-sm font-medium mb-4', getStatusColor(stats.status))}>
        {stats.message}
      </div>

      {/* Details */}
      {showDetails && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
          <div className="bg-white/60 rounded-xl p-3">
            <div className="text-gray-500 text-xs mb-1">Jours télétravail</div>
            <div className="font-bold text-gray-900 text-lg">{stats.teleworkDays}</div>
          </div>
          <div className="bg-white/60 rounded-xl p-3">
            <div className="text-gray-500 text-xs mb-1">Missions hors CH</div>
            <div className="font-bold text-gray-900 text-lg">
              {stats.missionDays}
              <span className="text-xs font-normal text-gray-500"> / 10 max</span>
            </div>
          </div>
          <div className="bg-white/60 rounded-xl p-3">
            <div className="text-gray-500 text-xs mb-1">Jours restants</div>
            <div className={cn('font-bold text-lg', getStatusColor(stats.status))}>
              {stats.remainingTeleworkDays}
            </div>
          </div>
          <div className="bg-white/60 rounded-xl p-3">
            <div className="text-gray-500 text-xs mb-1">Au bureau</div>
            <div className="font-bold text-gray-900 text-lg">{stats.officeDays}</div>
          </div>
          <div className="bg-white/60 rounded-xl p-3">
            <div className="text-gray-500 text-xs mb-1">Congés / Maladie</div>
            <div className="font-bold text-gray-900 text-lg">
              {stats.leaveDays + stats.sickDays}
            </div>
          </div>
          {stats.projectedEndOfYearRate !== null && (
            <div className="bg-white/60 rounded-xl p-3">
              <div className="text-gray-500 text-xs mb-1">Projection fin d&apos;année</div>
              <div className={cn(
                'font-bold text-lg',
                stats.projectedEndOfYearRate > 0.40 ? 'text-red-600' :
                stats.projectedEndOfYearRate > 0.35 ? 'text-orange-600' : 'text-green-600'
              )}>
                {(stats.projectedEndOfYearRate * 100).toFixed(1)}%
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
