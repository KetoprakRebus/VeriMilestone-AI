import { NextResponse } from 'next/server';
import { dbStore } from '@/db/store';
import { getSessionUser } from '@/lib/auth';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const project = dbStore.getProjectById(id, user.id, Boolean(user.isDemoAccount));

  if (!project) {
    return NextResponse.json({ success: false, error: 'Proyek tidak ditemukan.' }, { status: 404 });
  }

  // Enforce ownership check for real accounts
  if (!user.isDemoAccount) {
    const isOwner = project.clientUserId === user.id || project.freelancerUserId === user.id;
    if (!isOwner) {
      return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 403 });
    }
  }

  const milestones = dbStore.getMilestones(id);
  const ledger = dbStore.getLedger(id);
  const messages = dbStore.getMessages(id);

  return NextResponse.json({
    success: true,
    project,
    milestones,
    ledger,
    messages,
  });
}
