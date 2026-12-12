import { NextResponse } from 'next/server';
import { dbStore } from '@/db/store';
import { signSessionToken, COOKIE_NAME, AuthUser } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { role } = await req.json();

    if (role !== 'client' && role !== 'freelancer') {
      return NextResponse.json({ error: 'Peran tidak valid' }, { status: 400 });
    }

    const email = role === 'client' ? 'budi@kopinusantara.id' : 'andi@studiokarya.id';
    const user = dbStore.getUserByEmail(email);

    if (!user) {
      return NextResponse.json({ error: 'Akun demo tidak ditemukan' }, { status: 404 });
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
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Terjadi kesalahan server' }, { status: 500 });
  }
}
