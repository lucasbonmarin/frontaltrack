import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// POST /api/join/accept
// Creates user account and links to employee record
export async function POST(req: NextRequest) {
  const body = await req.json()
  const { token, email, password } = body

  if (!token || !email || !password) {
    return NextResponse.json({ error: 'Paramètres manquants' }, { status: 400 })
  }

  if (password.length < 8) {
    return NextResponse.json({ error: 'Mot de passe trop court (min. 8 caractères)' }, { status: 400 })
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

  if (!serviceRoleKey || !supabaseUrl) {
    return NextResponse.json(
      { error: 'Configuration serveur manquante — contactez l\'administrateur' },
      { status: 500 }
    )
  }

  // Admin client for privileged operations
  const adminSupabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  })

  // 1. Validate the invite token
  const { data: invite, error: inviteError } = await adminSupabase
    .from('company_invites')
    .select('id, company_id, email, expires_at, accepted_at')
    .eq('token', token)
    .eq('email', email.toLowerCase())
    .is('accepted_at', null)
    .gt('expires_at', new Date().toISOString())
    .single()

  if (inviteError || !invite) {
    return NextResponse.json(
      { error: 'Invitation invalide, expirée ou déjà utilisée' },
      { status: 400 }
    )
  }

  // 2. Check if user already exists with this email
  const { data: existingUsers } = await adminSupabase.auth.admin.listUsers()
  const existingUser = existingUsers?.users?.find(u => u.email === email.toLowerCase())

  let userId: string

  if (existingUser) {
    // User exists — link them
    userId = existingUser.id
  } else {
    // 3. Create the auth user
    const { data: newUser, error: createError } = await adminSupabase.auth.admin.createUser({
      email: email.toLowerCase(),
      password,
      email_confirm: true, // Auto-confirm email (invite flow)
    })

    if (createError || !newUser.user) {
      console.error('Create user error:', createError)
      return NextResponse.json(
        { error: 'Erreur lors de la création du compte' },
        { status: 500 }
      )
    }

    userId = newUser.user.id
  }

  // 4. Link user to employee record
  const { error: updateError } = await adminSupabase
    .from('employees')
    .update({ user_id: userId })
    .eq('company_id', invite.company_id)
    .eq('email', email.toLowerCase())
    .is('user_id', null) // Only update if not already linked

  if (updateError) {
    console.error('Employee link error:', updateError)
    return NextResponse.json(
      { error: 'Erreur lors de l\'activation du compte' },
      { status: 500 }
    )
  }

  // 5. Mark invite as accepted
  await adminSupabase
    .from('company_invites')
    .update({ accepted_at: new Date().toISOString() })
    .eq('id', invite.id)

  return NextResponse.json({
    success: true,
    message: 'Compte activé avec succès',
    user_id: userId,
  })
}
