import { NextResponse } from 'next/server';
import { dbStore } from '@/db/store';
import { verifyPassword, signSessionToken, COOKIE_NAME, AuthUser } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email dan password wajib diisi' }, { status: 400 });
    }

    const user = dbStore.getUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: 'Email atau password salah' }, { status: 401 });
    }

    const authUser: AuthUser = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      companyOrTitle: user.companyOrTitle,
      avatarColor: user.avatarColor,
      isDemoAccount: user.isDemoAccount,
    };

    const token = signSessionToken(authUser);
    const res = NextResponse.json({ success: true, user: authUser });

    res.cookies.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return res;
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Terjadi kesalahan server' }, { status: 500 });
  }
}
