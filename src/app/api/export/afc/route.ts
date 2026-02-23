import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { calculateTeleworkStats, generateAFCReport } from '@/lib/calculations'
import type { Checkin } from '@/lib/supabase/types'

export async function GET(request: NextRequest) {
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return new NextResponse('Unauthorized', { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const year = parseInt(searchParams.get('year') || String(new Date().getFullYear()))

  // Get the company managed by this user
  const { data: company, error: companyError } = await supabase
    .from('companies')
    .select('*')
    .eq('owner_id', user.id)
    .single()

  if (companyError || !company) {
    return new NextResponse('Company not found', { status: 404 })
  }

  // Get all employees
  const { data: employees } = await supabase
    .from('employees')
    .select('*')
    .eq('company_id', company.id)

  const employeeList = employees || []
  const employeeIds = employeeList.map(e => e.id)

  // Get all checkins for the year
  let allCheckins: Checkin[] = []
  if (employeeIds.length > 0) {
    const { data: checkins } = await supabase
      .from('checkins')
      .select('*')
      .in('employee_id', employeeIds)
      .gte('date', `${year}-01-01`)
      .lte('date', `${year}-12-31`)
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

  // Build the report data
  const reportData = employeeList.map(emp => ({
    first_name: emp.first_name,
    last_name: emp.last_name,
    email: emp.email,
    stats: calculateTeleworkStats(
      checkinsByEmployee[emp.id] || [],
      year,
      emp.total_annual_days
    ),
  }))

  const csv = generateAFCReport(reportData, year, company.name)

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="frontaltrack-afc-${year}-${company.name.replace(/\s+/g, '-')}.csv"`,
    },
  })
}
