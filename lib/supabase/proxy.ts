import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { cookies: { getAll: () => request.cookies.getAll(), setAll: (cookiesToSet) => { cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value)); response = NextResponse.next({ request }); cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options)) } } })
  const { data: { user } } = await supabase.auth.getUser()
  const pathname = request.nextUrl.pathname
  if (!user && pathname !== '/login' && !pathname.startsWith('/auth')) return NextResponse.redirect(new URL('/login', request.url))
  const mustChange = user?.user_metadata?.must_change_password === true
  if (user && mustChange && pathname !== '/cambiar-password' && !pathname.startsWith('/auth')) return NextResponse.redirect(new URL('/cambiar-password', request.url))
  if (user && !mustChange && pathname === '/cambiar-password') return NextResponse.redirect(new URL('/', request.url))
  if (user && pathname === '/login') return NextResponse.redirect(new URL('/', request.url))
  return response
}
