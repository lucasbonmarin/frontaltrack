import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// POST /api/employees/resend-invite
// Resends (or creates) an invitation for an employee
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { employee_id, email } = body

    if (!employee_id || !email) {
      return NextResponse.json({ error: 'employee_id et email requis' }, { status: 400 })
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

    // Verify ownership
    const { data: company } = await supabase
      .from('companies')
      .select('id')
      .eq('owner_id', user.id)
      .single()

    if (!company) return NextResponse.json({ error: 'Accès interdit' }, { status: 403 })

    // Verify employee belongs to this company
    const { data: employee } = await supabase
      .from('employees')
      .select('id, company_id')
      .eq('id', employee_id)
      .eq('company_id', company.id)
      .single()

    if (!employee) return NextResponse.json({ error: 'Employé introuvable' }, { status: 404 })

    // Invalidate old invites for this email
    await supabase
      .from('company_invites')
      .update({ accepted_at: new Date().toISOString() }) // Mark as "consumed" to invalidate
      .eq('company_id', company.id)
      .eq('email', email.toLowerCase())
      .is('accepted_at', null)

    // Create new invite
    const { data: invite } = await supabase
      .from('company_invites')
      .insert({ company_id: company.id, email: email.toLowerCase() })
      .select()
      .single()

    if (!invite) {
      return NextResponse.json({ error: 'Erreur lors de la création de l\'invitation' }, { status: 500 })
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const inviteLink = `${siteUrl}/join?token=${invite.token}&email=${encodeURIComponent(email)}`

    // Try to send via Supabase admin if available
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

    if (serviceRoleKey && supabaseUrl) {
      const { createClient: createAdminClient } = await import('@supabase/supabase-js')
      const adminSupabase = createAdminClient(supabaseUrl, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false }
      })
      await adminSupabase.auth.admin.inviteUserByEmail(email, {
        redirectTo: inviteLink,
      })
    }

    return NextResponse.json({ success: true, inviteLink })
  } catch (err) {
    console.error('Resend invite error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
