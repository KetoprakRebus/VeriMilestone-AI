import { NextResponse } from 'next/server';
import { dbStore } from '@/db/store';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const userProjects = dbStore.getProjects(
      user.id,
      Boolean(user.isDemoAccount),
      user.role,
      user.email,
      user.companyOrTitle
    );
    const allowedProjectIds = userProjects.map(p => p.id);

    const ledger = dbStore.getLedger(undefined, allowedProjectIds);
    return NextResponse.json({ success: true, ledger });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: 'Gagal memuat ledger.' }, { status: 500 });
  }
}
