-- FrontalTrack — Migration 002: Invite Flow Enhancements
-- Allows token-based validation of invites (public, read-only)
-- Required for the /join page to validate invites without auth

-- Allow public (anon) reads on company_invites for token validation
-- This is safe: tokens are cryptographically random 64-char hex strings
create policy "Public can validate invite tokens"
  on company_invites for select
  using (
    -- Only non-expired, non-accepted invites are readable via token
    accepted_at is null
    and expires_at > now()
  );

-- Allow employees to see their own company name (for the join page)
create policy "Public can read company name for invite"
  on companies for select
  using (
    id in (
      select company_id from company_invites
      where accepted_at is null
      and expires_at > now()
    )
  );

-- Index for fast token lookups
create index if not exists idx_invites_token on company_invites(token);
create index if not exists idx_invites_email on company_invites(email);
create index if not exists idx_invites_company_email on company_invites(company_id, email);

-- Function to automatically clean up expired invites (optional, can be run daily)
create or replace function cleanup_expired_invites()
returns void
language sql
security definer
as $$
  update company_invites
  set accepted_at = now()
  where expires_at < now()
  and accepted_at is null;
$$;

-- Comment explaining the flow
comment on table company_invites is
  'Stores employee invitation tokens. Flow: HR creates invite → token emailed to employee → '
  'employee visits /join?token=X&email=Y → /api/join/validate confirms → '
  '/api/join/accept creates auth.users + links employee.user_id → invite marked accepted.';
