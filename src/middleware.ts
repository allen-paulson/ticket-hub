import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })
  const { pathname } = request.nextUrl

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Only protect /admin/* routes
  if (!pathname.startsWith('/admin')) {
    return supabaseResponse
  }

  // Allow public admin auth routes
  const publicAdminRoutes = ['/admin/login', '/admin/register']
  if (publicAdminRoutes.includes(pathname)) {
    return supabaseResponse
  }

  // Require authenticated user
  if (!user) {
    const url = request.nextUrl.clone()
    url.pathname = '/admin/login'
    return NextResponse.redirect(url)
  }

  // Onboarding route: allow authenticated users without venue
  if (pathname === '/admin/onboarding') {
    return supabaseResponse
  }

  // All other admin routes: require venue record (via Supabase REST, Edge-compatible)
  const { data: venue } = await supabase
    .from('venues')
    .select('id')
    .eq('admin_user_id', user.id)
    .limit(1)
    .maybeSingle()

  if (!venue) {
    const url = request.nextUrl.clone()
    url.pathname = '/admin/onboarding'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
