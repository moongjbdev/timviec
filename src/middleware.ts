import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require RECRUITER role
const employerRoutes = ['/employer'];

// Routes that require ADMIN role
const adminRoutes = ['/admin'];

// Routes only for non-authenticated users  
const authRoutes = ['/login', '/register'];

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Get token and auth state from cookies
    const accessToken = request.cookies.get('accessToken')?.value;
    const authState = request.cookies.get('jobify-auth')?.value;

    const isAuthenticated = !!accessToken;

    // Parse user role from auth state
    let userRole: string | null = null;
    if (authState) {
        try {
            const parsed = JSON.parse(authState);
            userRole = parsed?.state?.user?.role || null;
        } catch {
            // Invalid JSON, ignore
        }
    }

    // Check route types
    const isEmployerRoute = employerRoutes.some(route => pathname.startsWith(route));
    const isAdminRoute = adminRoutes.some(route => pathname.startsWith(route));
    const isAuthRoute = authRoutes.some(route => pathname.startsWith(route));

    // Admin routes - require ADMIN role
    if (isAdminRoute) {
        if (!isAuthenticated) {
            const loginUrl = new URL('/login', request.url);
            loginUrl.searchParams.set('callbackUrl', pathname);
            return NextResponse.redirect(loginUrl);
        }
        if (userRole !== 'ADMIN') {
            // Non-admin users go to home
            return NextResponse.redirect(new URL('/', request.url));
        }
    }

    // Employer routes - require RECRUITER role
    if (isEmployerRoute) {
        if (!isAuthenticated) {
            const loginUrl = new URL('/login', request.url);
            loginUrl.searchParams.set('callbackUrl', pathname);
            return NextResponse.redirect(loginUrl);
        }
        if (userRole !== 'RECRUITER') {
            // Non-recruiter users go to home
            return NextResponse.redirect(new URL('/', request.url));
        }
    }

    // Candidate Dashboard (/dashboard) - Redirect RECRUITER and ADMIN
    if (pathname === '/dashboard' || pathname.startsWith('/dashboard/')) {
        if (!isAuthenticated) {
            const loginUrl = new URL('/login', request.url);
            loginUrl.searchParams.set('callbackUrl', pathname);
            return NextResponse.redirect(loginUrl);
        }
        if (userRole === 'RECRUITER') {
            return NextResponse.redirect(new URL('/employer', request.url));
        }
        if (userRole === 'ADMIN') {
            return NextResponse.redirect(new URL('/admin', request.url));
        }
    }

    // Redirect authenticated users from auth routes
    if (isAuthRoute && isAuthenticated) {
        if (userRole === 'ADMIN') {
            return NextResponse.redirect(new URL('/admin', request.url));
        }
        if (userRole === 'RECRUITER') {
            return NextResponse.redirect(new URL('/employer', request.url));
        }
        // Candidate goes to home
        return NextResponse.redirect(new URL('/', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*|$).*)',
    ],
};
