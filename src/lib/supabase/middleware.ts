import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { sanitizeRedirectPath } from '@/lib/redirect'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isStudentRoute = request.nextUrl.pathname.startsWith('/student')
  const isAuthRoute = request.nextUrl.pathname.startsWith('/login') || request.nextUrl.pathname.startsWith('/register')
  const isDemoCertificate = request.nextUrl.pathname === '/student/certificate/demo'

  if (isStudentRoute && !isDemoCertificate && !user) {
    // Redirect unauthenticated users trying to access student routes to login
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    const fullPath = `${request.nextUrl.pathname}${request.nextUrl.search}`
    url.searchParams.set('redirectTo', fullPath)
    return NextResponse.redirect(url)
  }

  if (isAuthRoute && user) {
    // Redirect authenticated users away from auth routes to their target or dashboard
    const target = sanitizeRedirectPath(request.nextUrl.searchParams.get('redirectTo'), '/student')
    const url = request.nextUrl.clone()
    const [targetPathname, targetSearch] = target.split('?')
    url.pathname = targetPathname
    url.search = targetSearch ? `?${targetSearch}` : ''
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
