import { createClient } from '@/lib/supabase/server'
import { createServerClient } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'

// POST /api/employees — Create employee + send invite
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { first_name, last_name, email, start_date, total_annual_days } = body

    // Validate required fields
    if (!first_name || !last_name || !email || !start_date) {
      return NextResponse.json({ error: 'Tous les champs obligatoires sont requis' }, { status: 400 })
    }

    if (!email.includes('@')) {
      return NextResponse.json({ error: 'Email invalide' }, { status: 400 })
    }

    // Get authenticated user (HR admin)
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    // Get their company
    const { data: company, error: companyError } = await supabase
      .from('companies')
      .select('id, name')
      .eq('owner_id', user.id)
      .single()

    if (companyError || !company) {
      return NextResponse.json({ error: 'Entreprise non trouvée' }, { status: 403 })
    }

    // Create employee record (user_id will be null until they accept)
    const { data: employee, error: empError } = await supabase
      .from('employees')
      .insert({
        company_id: company.id,
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        email: email.toLowerCase().trim(),
        start_date,
        total_annual_days: total_annual_days || 220,
      })
      .select()
      .single()

    if (empError) {
      if (empError.code === '23505') {
        return NextResponse.json(
          { error: 'Un employé avec cet email existe déjà dans votre entreprise' },
          { status: 409 }
        )
      }
      console.error('Employee insert error:', empError)
      return NextResponse.json({ error: 'Erreur lors de la création de l\'employé' }, { status: 500 })
    }

    // Create invite record with secure token
    const { data: invite, error: inviteError } = await supabase
      .from('company_invites')
      .insert({
        company_id: company.id,
        email: email.toLowerCase().trim(),
      })
      .select()
      .single()

    if (inviteError) {
      console.error('Invite insert error:', inviteError)
      // Employee was created but invite failed — still return success
      // RH can resend the invite later
    }

    // Send invite email via Supabase Admin (if service role available)
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

    if (serviceRoleKey && supabaseUrl && invite) {
      try {
        // Use Supabase Admin API to invite user by email
        const { createClient: createAdminClient } = await import('@supabase/supabase-js')
        const adminSupabase = createAdminClient(supabaseUrl, serviceRoleKey, {
          auth: { autoRefreshToken: false, persistSession: false }
        })

        const inviteUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/join?token=${invite.token}&email=${encodeURIComponent(email)}`

        await adminSupabase.auth.admin.inviteUserByEmail(email, {
          data: {
            invite_token: invite.token,
            company_name: company.name,
            employee_id: employee.id,
          },
          redirectTo: inviteUrl,
        })
      } catch (adminError) {
        console.error('Admin invite error:', adminError)
        // Non-fatal: invite record exists, RH can share link manually
      }
    }

    // Build the manual invite link (always return, as fallback)
    const inviteToken = invite?.token
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const inviteLink = inviteToken
      ? `${siteUrl}/join?token=${inviteToken}&email=${encodeURIComponent(email)}`
      : null

    return NextResponse.json({
      success: true,
      employee: {
        id: employee.id,
        name: `${employee.first_name} ${employee.last_name}`,
        email: employee.email,
      },
      inviteLink,
      message: serviceRoleKey
        ? `Invitation envoyée à ${email}`
        : `Employé créé. Envoyez ce lien manuellement : ${inviteLink}`,
    })

  } catch (err) {
    console.error('Unexpected error:', err)
    return NextResponse.json({ error: 'Erreur serveur inattendue' }, { status: 500 })
  }
}

// GET /api/employees — List employees for current company
export async function GET() {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { data: company } = await supabase
    .from('companies')
    .select('id')
    .eq('owner_id', user.id)
    .single()

  if (!company) {
    return NextResponse.json({ employees: [] })
  }

  const { data: employees, error } = await supabase
    .from('employees')
    .select('*')
    .eq('company_id', company.id)
    .order('last_name', { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ employees: employees || [] })
}
