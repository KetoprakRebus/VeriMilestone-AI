import { NextResponse } from 'next/server';
import { dbStore } from '@/db/store';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: milestoneId } = await params;
    const { freelancerSharePct, clientRefundPct, verdictSummary, aiReasoning } = await req.json();

    const milestone = dbStore.getMilestoneById(milestoneId);
    if (!milestone) {
      return NextResponse.json({ success: false, error: 'Milestone tidak ditemukan.' }, { status: 404 });
    }

    const project = dbStore.getProjectById(milestone.projectId);
    if (!project) {
      return NextResponse.json({ success: false, error: 'Proyek tidak ditemukan.' }, { status: 404 });
    }

    const totalAmount = Number(milestone.amount);
    const freelancerAmount = Math.round((totalAmount * freelancerSharePct) / 100);
    const clientAmount = totalAmount - freelancerAmount;

    const currentEscrow = Number(project.escrowBalance);
    const currentReleased = Number(project.releasedAmount);

    if (currentEscrow < totalAmount) {
      return NextResponse.json({ success: false, error: 'Saldo escrow tidak mencukupi untuk eksekusi sengketa.' }, { status: 400 });
    }

    const now = new Date().toISOString();
    const newEscrow = currentEscrow - totalAmount;
    const newReleased = currentReleased + freelancerAmount;

    project.escrowBalance = newEscrow;
    project.releasedAmount = newReleased;
    dbStore.saveProject(project);

    milestone.status = 'verified_released';
    milestone.releasedAt = now;
    dbStore.saveMilestone(milestone);

    // Add ledger entries
    if (freelancerAmount > 0) {
      dbStore.addLedgerEntry({
        id: 'led-' + Math.random().toString(36).substring(2, 9),
        projectId: project.id,
        milestoneId: milestone.id,
        entryType: 'dispute_split_freelancer',
        paymentChannel: 'ESCROW_VAULT',
        idempotencyKey: 'dispute-free-' + milestoneId + '-' + Date.now(),
        amount: freelancerAmount,
        escrowBalanceBefore: currentEscrow,
        escrowBalanceAfter: newEscrow,
        actorRole: 'system',
        notes: `Mediasi Sengketa AI: Bagian Freelancer (${freelancerSharePct}%). ${verdictSummary}`,
        createdAt: now,
      });
    }

    if (clientAmount > 0) {
      dbStore.addLedgerEntry({
        id: 'led-' + Math.random().toString(36).substring(2, 9),
        projectId: project.id,
        milestoneId: milestone.id,
        entryType: 'dispute_refund_client',
        paymentChannel: 'ESCROW_VAULT',
        idempotencyKey: 'dispute-client-' + milestoneId + '-' + Date.now(),
        amount: clientAmount,
        escrowBalanceBefore: newEscrow,
        escrowBalanceAfter: newEscrow,
        actorRole: 'system',
        notes: `Mediasi Sengketa AI: Refund Klien (${clientRefundPct}%). ${verdictSummary}`,
        createdAt: now,
      });
    }

    dbStore.addMessage({
      id: 'msg-' + Math.random().toString(36).substring(2, 9),
      projectId: project.id,
      senderRole: 'ai_guardian',
      senderName: 'VeriMilestone AI Mediator',
      content: `Sengketa milestone #${milestone.orderIndex} telah diselesaikan via Mediasi AI. Putusan: Freelancer menerima Rp ${freelancerAmount.toLocaleString('id-ID')} (${freelancerSharePct}%) dan Klien menerima refund Rp ${clientAmount.toLocaleString('id-ID')} (${clientRefundPct}%).`,
      isScopeCreep: false,
      createdAt: now,
    });

    return NextResponse.json({ success: true, milestone, project });
  } catch (error: any) {
    console.error('Execute dispute split error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Gagal mengeksekusi sengketa.' }, { status: 500 });
  }
}
