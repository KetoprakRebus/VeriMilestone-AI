import { NextResponse } from 'next/server';
import { dbStore } from '@/db/store';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: milestoneId } = await params;
    const { simulateFastForward } = await req.json();

    const milestone = dbStore.getMilestoneById(milestoneId);
    if (!milestone) {
      return NextResponse.json({ success: false, error: 'Milestone tidak ditemukan.' }, { status: 404 });
    }

    if (milestone.status !== 'submitted') {
      return NextResponse.json({ success: false, error: 'Milestone belum berstatus submitted.' }, { status: 400 });
    }

    const project = dbStore.getProjectById(milestone.projectId);
    if (!project) {
      return NextResponse.json({ success: false, error: 'Proyek tidak ditemukan.' }, { status: 404 });
    }

    const now = new Date().toISOString();
    const amountNum = Number(milestone.amount);
    const currentEscrow = Number(project.escrowBalance);
    const currentReleased = Number(project.releasedAmount);

    if (currentEscrow < amountNum) {
      return NextResponse.json({ success: false, error: 'Saldo escrow tidak mencukupi.' }, { status: 400 });
    }

    const newEscrow = currentEscrow - amountNum;
    const newReleased = currentReleased + amountNum;

    // Update project
    project.escrowBalance = newEscrow;
    project.releasedAmount = newReleased;
    dbStore.saveProject(project);

    // Update milestone
    milestone.status = 'verified_released';
    milestone.releasedAt = now;
    dbStore.saveMilestone(milestone);

    // Ledger entry
    const idempotencyKey = 'auto-release-' + milestoneId + '-' + Date.now();
    dbStore.addLedgerEntry({
      id: 'led-' + Math.random().toString(36).substring(2, 9),
      projectId: project.id,
      milestoneId: milestone.id,
      entryType: 'auto_release_72h',
      paymentChannel: 'ESCROW_VAULT',
      idempotencyKey,
      amount: amountNum,
      escrowBalanceBefore: currentEscrow,
      escrowBalanceAfter: newEscrow,
      actorRole: 'system',
      notes: 'Pencairan otomatis 72 jam karena batas waktu tinjauan klien telah berakhir (Anti-Ghosting).',
      createdAt: now,
    });

    dbStore.addMessage({
      id: 'msg-' + Math.random().toString(36).substring(2, 9),
      projectId: project.id,
      senderRole: 'ai_guardian',
      senderName: 'VeriMilestone AI Guardian',
      content: `Batas waktu tinjauan 72 jam telah berakhir. Dana milestone #${milestone.orderIndex} sebesar Rp ${amountNum.toLocaleString('id-ID')} telah dicairkan otomatis ke Freelancer.`,
      isScopeCreep: false,
      createdAt: now,
    });

    return NextResponse.json({ success: true, milestone, project });
  } catch (error: any) {
    console.error('Auto release error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Gagal auto-release.' }, { status: 500 });
  }
}
