import { NextResponse } from 'next/server';
import { dbStore } from '@/db/store';
import { getSessionUser } from '@/lib/auth';
import { generateContractFromBrief } from '@/services/ai-engine';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const projects = dbStore.getProjects(
      user.id,
      Boolean(user.isDemoAccount),
      user.role,
      user.email,
      user.companyOrTitle
    );

    return NextResponse.json({ success: true, projects });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: 'Gagal memuat proyek.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, clientName, freelancerName, partnerEmail, rawBrief, totalBudget } = body;

    if (!title || !rawBrief || !totalBudget) {
      return NextResponse.json({ success: false, error: 'Judul, Brief, dan Anggaran wajib diisi.' }, { status: 400 });
    }

    const budgetNum = Number(totalBudget);
    const aiContract = await generateContractFromBrief(rawBrief, budgetNum);

    const projectId = 'proj-' + Math.random().toString(36).substring(2, 9);
    const now = new Date().toISOString();

    let clientUserId: string | undefined = user.role === 'client' ? user.id : undefined;
    let freelancerUserId: string | undefined = user.role === 'freelancer' ? user.id : undefined;

    if (partnerEmail && typeof partnerEmail === 'string' && partnerEmail.trim()) {
      const partnerUser = dbStore.getUserByEmail(partnerEmail.trim());
      if (partnerUser) {
        if (user.role === 'client' && partnerUser.role === 'freelancer') {
          freelancerUserId = partnerUser.id;
        } else if (user.role === 'freelancer' && partnerUser.role === 'client') {
          clientUserId = partnerUser.id;
        }
      }
    }

    const newProject = {
      id: projectId,
      title,
      clientName: clientName || (user.role === 'client' ? user.companyOrTitle || user.fullName : 'Klien'),
      freelancerName: freelancerName || (user.role === 'freelancer' ? user.companyOrTitle || user.fullName : 'Freelancer'),
      clientUserId,
      freelancerUserId,
      rawBrief,
      totalBudget: budgetNum,
      escrowBalance: 0,
      releasedAmount: 0,
      currency: 'IDR',
      status: 'active' as const,
      isDemo: Boolean(user.isDemoAccount),
      createdAt: now,
    };

    const newMilestones = (aiContract.milestones || []).map((m: any, idx: number) => ({
      id: 'ms-' + Math.random().toString(36).substring(2, 9),
      projectId,
      orderIndex: m.orderIndex || idx + 1,
      title: m.title,
      description: m.description,
      amount: Number(m.amount),
      dueDate: new Date(Date.now() + (m.dueDateDaysFromNow || (idx + 1) * 7) * 86400000).toISOString(),
      isAddOn: false,
      acceptanceCriteria: m.acceptanceCriteria || [
        { id: 'ac-' + idx + '-1', label: 'Hasil kerja sesuai spesifikasi kontrak', passed: false },
        { id: 'ac-' + idx + '-2', label: 'Disetujui oleh klien tanpa kendala mayor', passed: false },
      ],
      status: 'pending_deposit' as const,
      createdAt: now,
    }));

    dbStore.createProjectWithMilestones(newProject, newMilestones);

    dbStore.addMessage({
      id: 'msg-' + Math.random().toString(36).substring(2, 9),
      projectId,
      senderRole: 'ai_guardian',
      senderName: 'VeriMilestone AI Guardian',
      content: `Kontrak proyek "${title}" berhasil disusun secara otomatis oleh AI menjadi ${newMilestones.length} milestone pembayaran. Silakan lakukan deposit escrow untuk memulai.`,
      isScopeCreep: false,
      createdAt: now,
    });

    return NextResponse.json({ 
      success: true, 
      id: newProject.id, 
      project: newProject 
    }, { status: 201 });
  } catch (error: any) {
    console.error('Create project error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Gagal membuat proyek.' }, { status: 500 });
  }
}
