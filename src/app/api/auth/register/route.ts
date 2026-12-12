import { NextResponse } from 'next/server';
import { dbStore, User } from '@/db/store';
import { hashPassword, signSessionToken, COOKIE_NAME, AuthUser } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { fullName, email, password, role, companyOrTitle } = await req.json();

    if (!fullName || !email || !password || !role || !companyOrTitle) {
      return NextResponse.json({ error: 'Semua kolom wajib diisi' }, { status: 400 });
    }

    const existing = dbStore.getUserByEmail(email);
    if (existing) {
      return NextResponse.json({ error: 'Email sudah terdaftar. Silakan masuk.' }, { status: 400 });
    }

    const newUser: User = {
      id: 'user-' + Math.random().toString(36).substring(2, 9),
      fullName,
      email,
      passwordHash: hashPassword(password),
      role,
      companyOrTitle,
      avatarColor: role === 'client' ? 'emerald' : 'indigo',
      isDemoAccount: false,
      createdAt: new Date().toISOString(),
    };

    dbStore.saveUser(newUser);

    const authUser: AuthUser = {
      id: newUser.id,
      fullName: newUser.fullName,
      email: newUser.email,
      role: newUser.role,
      companyOrTitle: newUser.companyOrTitle,
      avatarColor: newUser.avatarColor,
      isDemoAccount: newUser.isDemoAccount,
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
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Terjadi kesalahan server' }, { status: 500 });
  }
}
