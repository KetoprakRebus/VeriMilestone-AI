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
    const cleanId = id ? decodeURIComponent(id).trim() : "";

    if (!cleanId || cleanId === "undefined" || cleanId === "null") {
      return NextResponse.json({ success: false, error: "ID proyek kosong atau tidak terbaca dari URL." }, { status: 400 });
    }

    // Handle demo/alias
    const isDemoSlug = ['proj-demo-12345', 'demo', 'proj demo 12345', 'latest'].includes(cleanId);
    
    let project;
    if (isDemoSlug || cleanId === 'latest') {
        const all = dbStore.getProjects(user.id, Boolean(user.isDemoAccount), user.role, user.email, user.companyOrTitle);
        if (cleanId === 'latest') {
            project = all[all.length - 1];
        } else {
            project = dbStore.getProjectById('proj-demo-12345', user.id, Boolean(user.isDemoAccount));
        }
    } else {
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanId);
        if (!isUuid) {
            return NextResponse.json({ success: false, error: 'ID proyek tidak valid.' }, { status: 400 });
        }
        project = dbStore.getProjectById(cleanId, user.id, Boolean(user.isDemoAccount));
    }

    if (!project) {
      return NextResponse.json({ success: false, error: 'Proyek tidak ditemukan di database.' }, { status: 404 });
    }

    // Self-healing ownership
    if (!user.isDemoAccount) {
      const isOwner = project.clientUserId === user.id || project.freelancerUserId === user.id;
      if (!isOwner) {
        if (user.role === 'client' && !project.clientUserId) {
            project.clientUserId = user.id;
            dbStore.saveProject(project);
        } else if (user.role === 'freelancer' && !project.freelancerUserId) {
            project.freelancerUserId = user.id;
            dbStore.saveProject(project);
        } else {
            return NextResponse.json({ success: false, error: 'Akses ditolak.' }, { status: 403 });
        }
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
