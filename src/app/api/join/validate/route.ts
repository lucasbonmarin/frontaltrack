import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// GET /api/join/validate?token=xxx&email=xxx
// Validates an invite token before showing the form
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const token = searchParams.get('token')
  const email = searchParams.get('email')

  if (!token || !email) {
    return NextResponse.json({ error: 'Paramètres manquants' }, { status: 400 })
  }

  // Use service role or anon - invites are public by design (token-based)
  const supabase = await createClient()

  // Find the invite
  const { data: invite, error: inviteError } = await supabase
    .from('company_invites')
    .select('*, companies(name)')
    .eq('token', token)
    .eq('email', email.toLowerCase())
    .is('accepted_at', null)
    .gt('expires_at', new Date().toISOString())
    .single()

  if (inviteError || !invite) {
    return NextResponse.json(
      { error: 'Invitation invalide, expirée ou déjà utilisée' },
      { status: 404 }
    )
  }

  // Find the employee record
  const { data: employee, error: empError } = await supabase
    .from('employees')
    .select('first_name, last_name, email')
    .eq('company_id', invite.company_id)
    .eq('email', email.toLowerCase())
    .single()

  if (empError || !employee) {
    return NextResponse.json(
      { error: 'Employé introuvable pour cette invitation' },
      { status: 404 }
    )
  }

  const company = invite.companies as unknown as { name: string }

  return NextResponse.json({
    valid: true,
    company_name: company?.name || 'Votre entreprise',
    employee_name: `${employee.first_name} ${employee.last_name}`,
    email: employee.email,
  })
}
