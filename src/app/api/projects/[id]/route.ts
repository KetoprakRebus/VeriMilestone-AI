import { NextResponse } from 'next/server';
import { dbStore } from '@/db/store';
import { getSessionUser } from '@/lib/auth';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const cleanId = decodeURIComponent(id).trim();

    // UUID or valid demo slug validation
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanId);
    const isDemoSlug = ['proj-demo-12345', 'demo', 'proj demo 12345'].includes(cleanId);

    if (!isUuid && !isDemoSlug) {
      return NextResponse.json({ success: false, error: 'ID proyek tidak valid.' }, { status: 400 });
    }

    let project = dbStore.getProjectById(cleanId, user.id, Boolean(user.isDemoAccount));

    // Fallback self-healing or demo lookup for slugs
    if (!project && isDemoSlug) {
      project = dbStore.getProjectById('proj-demo-12345', user.id, Boolean(user.isDemoAccount));
    }

    if (!project) {
      return NextResponse.json({ success: false, error: 'Proyek tidak ditemukan.' }, { status: 404 });
    }

    // Self-healing ownership link if unassigned
    if (!user.isDemoAccount) {
      if (user.role === 'client' && !project.clientUserId) {
        project.clientUserId = user.id;
        dbStore.saveProject(project);
      } else if (user.role === 'freelancer' && !project.freelancerUserId) {
        project.freelancerUserId = user.id;
        dbStore.saveProject(project);
      }
    }

    const milestones = dbStore.getMilestones(project.id);
    const ledger = dbStore.getLedger(project.id);
    const messages = dbStore.getMessages(project.id);

    return NextResponse.json({
      success: true,
      project,
      milestones,
      ledger,
      messages,
    });
  } catch (error: any) {
    console.error('Get project error:', error);
    return NextResponse.json({ success: false, error: 'Gagal memuat proyek.' }, { status: 500 });
  }
}
