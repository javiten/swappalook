// Resets the three demo accounts to a temporary password and forces each one
// to choose a new password on its next login (see app/cambiar-password).
// Server-side only: needs the Supabase service-role key.
//
//   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/reset-passwords.mjs
//
// Optional: RESET_PASSWORD=otra123 to use a different temporary password.
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
const TEMP_PASSWORD = process.env.RESET_PASSWORD || 'swappa123'
const LOGINS = ['nails', 'lashes', 'beauty']

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

async function findUserByEmail(email) {
  for (let page = 1; page < 50; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 })
    if (error) throw new Error(`listUsers: ${error.message}`)
    const match = data.users.find((u) => u.email?.toLowerCase() === email)
    if (match) return match
    if (data.users.length < 200) return null
  }
  return null
}

let failed = false
for (const handle of LOGINS) {
  const email = `${handle}@swappalook.example`
  const user = await findUserByEmail(email)
  if (!user) {
    console.error(`✗ ${handle}@swappa: user not found (${email})`)
    failed = true
    continue
  }
  const { error } = await supabase.auth.admin.updateUserById(user.id, {
    password: TEMP_PASSWORD,
    user_metadata: { ...user.user_metadata, must_change_password: true },
  })
  if (error) {
    console.error(`✗ ${handle}@swappa: ${error.message}`)
    failed = true
  } else {
    console.log(`✓ ${handle}@swappa reset; must change password on next login`)
  }
}
process.exit(failed ? 1 : 0)
