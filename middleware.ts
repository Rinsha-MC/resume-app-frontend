import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const authCookie = request.cookies.get('isLoggedIn');
    const { pathname } = request.nextUrl;

    // Only '/login' is accessible without being logged in
    const isLoginPage = pathname === '/login';

    if (!authCookie && !isLoginPage) {
        // Redirect everyone (including home page) to login if not logged in
        return NextResponse.redirect(new URL('/login', request.url));
    }

    if (authCookie && isLoginPage) {
        // Redirect to appropriate dashboard if already logged in
        const userRole = request.cookies.get('userRole')?.value;
        const target = userRole === 'hr' ? '/hr/dashboard' : '/dashboard';
        return NextResponse.redirect(new URL(target, request.url));
    }

    return NextResponse.next();
}


// See "Matching Paths" below to learn more
export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
