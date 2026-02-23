import type { Checkin } from './supabase/types'

// AFC Rules since January 1, 2026:
// - Telework up to 40% of annual work time = taxed in Switzerland (neutral)
// - Up to 10 days of temporary missions outside Switzerland included in the 40%
// - Above 40% OR more than 10 mission days = fiscally impacts employee
// - Employer must declare the telework RATE to AFC by January N for year N-1

export const AFC_TELEWORK_THRESHOLD = 0.40 // 40%
export const AFC_MISSION_DAYS_LIMIT = 10   // max mission days in the 40%
export const WARNING_THRESHOLD = 0.30       // warn at 30% (10% margin)
export const DANGER_THRESHOLD = 0.38        // danger at 38%

export interface TeleworkStats {
  year: number
  totalWorkingDays: number
  teleworkDays: number
  missionDays: number  // days worked outside Switzerland (missions)
  officeDays: number
  leaveDays: number
  sickDays: number
  teleworkRate: number        // telework + mission days / total
  missionDaysUsed: number     // how many mission days used out of 10
  status: 'ok' | 'warning' | 'danger' | 'over_threshold'
  remainingTeleworkDays: number  // days left before hitting 40%
  remainingMissionDays: number   // mission days left (max 10)
  projectedEndOfYearRate: number | null  // linear projection
  message: string
}

export function calculateTeleworkStats(
  checkins: Checkin[],
  year: number,
  totalAnnualDays: number = 220
): TeleworkStats {
  const yearCheckins = checkins.filter(c => c.date.startsWith(`${year}-`))

  const teleworkDays = yearCheckins.filter(c => c.location === 'teletravail').length
  const missionDays = yearCheckins.filter(c => c.location === 'mission_hors_suisse').length
  const officeDays = yearCheckins.filter(c => c.location === 'bureau').length
  const leaveDays = yearCheckins.filter(c => c.location === 'conge').length
  const sickDays = yearCheckins.filter(c => c.location === 'maladie').length

  // According to AFC rules: rate = (telework days + min(mission days, 10)) / total working days
  const countedMissionDays = Math.min(missionDays, AFC_MISSION_DAYS_LIMIT)
  const daysCountedOutsideCH = teleworkDays + countedMissionDays
  const teleworkRate = totalAnnualDays > 0 ? daysCountedOutsideCH / totalAnnualDays : 0

  const maxAllowedOutsideDays = Math.floor(totalAnnualDays * AFC_TELEWORK_THRESHOLD)
  const remainingTeleworkDays = Math.max(0, maxAllowedOutsideDays - daysCountedOutsideCH)
  const remainingMissionDays = Math.max(0, AFC_MISSION_DAYS_LIMIT - missionDays)

  // Linear projection based on current date
  const today = new Date()
  const currentYear = today.getFullYear()
  let projectedEndOfYearRate: number | null = null
  if (year === currentYear && yearCheckins.length > 0) {
    const dayOfYear = getDayOfYear(today)
    const projectedTotal = (daysCountedOutsideCH / dayOfYear) * totalAnnualDays
    projectedEndOfYearRate = projectedTotal / totalAnnualDays
  }

  let status: TeleworkStats['status'] = 'ok'
  let message = ''

  if (teleworkRate >= AFC_TELEWORK_THRESHOLD) {
    status = 'over_threshold'
    message = `⛔ Seuil dépassé ! (${(teleworkRate * 100).toFixed(1)}% / 40%) — Conséquences fiscales pour l'employé`
  } else if (teleworkRate >= DANGER_THRESHOLD) {
    status = 'danger'
    message = `🔴 Attention ! ${(teleworkRate * 100).toFixed(1)}% — Plus que ${remainingTeleworkDays} jour(s) avant le seuil de 40%`
  } else if (teleworkRate >= WARNING_THRESHOLD) {
    status = 'warning'
    message = `🟡 Vigilance : ${(teleworkRate * 100).toFixed(1)}% — ${remainingTeleworkDays} jours de télétravail restants`
  } else {
    message = `✅ Conforme : ${(teleworkRate * 100).toFixed(1)}% (seuil : 40%) — ${remainingTeleworkDays} jours restants`
  }

  if (missionDays > AFC_MISSION_DAYS_LIMIT) {
    message += ` | ⚠️ Missions hors CH : ${missionDays} jours (max 10 jours dans le seuil 40%)`
  }

  return {
    year,
    totalWorkingDays: totalAnnualDays,
    teleworkDays,
    missionDays,
    officeDays,
    leaveDays,
    sickDays,
    teleworkRate,
    missionDaysUsed: Math.min(missionDays, AFC_MISSION_DAYS_LIMIT),
    status,
    remainingTeleworkDays,
    remainingMissionDays,
    projectedEndOfYearRate,
    message,
  }
}

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0)
  const diff = date.getTime() - start.getTime()
  const oneDay = 1000 * 60 * 60 * 24
  return Math.floor(diff / oneDay)
}

export function generateAFCReport(
  employees: Array<{
    first_name: string
    last_name: string
    email: string
    stats: TeleworkStats
  }>,
  year: number,
  companyName: string
): string {
  const lines: string[] = [
    `# Rapport AFC — Taux de télétravail ${year}`,
    `# Entreprise : ${companyName}`,
    `# Généré le : ${new Date().toLocaleDateString('fr-CH')}`,
    `# Conformité : Convention franco-suisse CDI, avenant 2026`,
    ``,
    `NOM;PRÉNOM;EMAIL;JOURS_TÉLÉTRAVAIL;JOURS_MISSIONS;JOURS_TOTAL;TAUX_TÉLÉTRAVAIL;STATUT`,
  ]

  for (const emp of employees) {
    const { stats } = emp
    const rate = (stats.teleworkRate * 100).toFixed(2)
    const status = stats.status === 'ok' ? 'CONFORME' :
      stats.status === 'warning' ? 'AVERTISSEMENT' :
      stats.status === 'danger' ? 'DANGER' : 'SEUIL_DÉPASSÉ'

    lines.push(
      `${emp.last_name};${emp.first_name};${emp.email};${stats.teleworkDays};${stats.missionDays};${stats.totalWorkingDays};${rate}%;${status}`
    )
  }

  return lines.join('\n')
}

export function getStatusColor(status: TeleworkStats['status']): string {
  switch (status) {
    case 'ok': return 'text-green-600'
    case 'warning': return 'text-yellow-600'
    case 'danger': return 'text-orange-600'
    case 'over_threshold': return 'text-red-600'
  }
}

export function getStatusBgColor(status: TeleworkStats['status']): string {
  switch (status) {
    case 'ok': return 'bg-green-50 border-green-200'
    case 'warning': return 'bg-yellow-50 border-yellow-200'
    case 'danger': return 'bg-orange-50 border-orange-200'
    case 'over_threshold': return 'bg-red-50 border-red-200'
  }
}
