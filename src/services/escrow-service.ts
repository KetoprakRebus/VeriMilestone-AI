import { dbStore } from '@/db/store';
import { auditDeliverableWithAI } from './ai-engine';

export async function depositMilestoneEscrow({
  projectId,
  milestoneId,
  paymentChannel,
  idempotencyKey,
}: {
  projectId: string;
  milestoneId: string;
  paymentChannel: string;
  idempotencyKey: string;
}) {
  const existingLedger = dbStore.checkIdempotency(idempotencyKey);
  if (existingLedger) {
    return { success: true, message: 'Transaksi idempoten sudah diproses sebelumnya.', ledgerId: existingLedger.id };
  }

  const project = dbStore.getProjectById(projectId);
  const milestone = dbStore.getMilestoneById(milestoneId);

  if (!project || !milestone) {
    throw new Error('Proyek atau Milestone tidak ditemukan.');
  }

  if (milestone.status !== 'pending_deposit') {
    throw new Error('Milestone tidak berada dalam status menunggu deposit.');
  }

  const amount = Number(milestone.amount);
  const balanceBefore = Number(project.escrowBalance);
  const balanceAfter = balanceBefore + amount;

  // Update milestone
  milestone.status = 'escrow_funded';
  dbStore.saveMilestone(milestone);

  // Update project escrow balance
  project.escrowBalance = balanceAfter;
  dbStore.saveProject(project);

  // Insert ledger entry
  const ledgerId = 'led-' + Math.random().toString(36).substring(2, 9);
  dbStore.addLedgerEntry({
    id: ledgerId,
    projectId,
    milestoneId,
    entryType: 'deposit_in',
    paymentChannel,
    idempotencyKey,
    amount,
    escrowBalanceBefore: balanceBefore,
    escrowBalanceAfter: balanceAfter,
    actorRole: 'client',
    notes: `Deposit dana untuk milestone "${milestone.title}" via ${paymentChannel}`,
    createdAt: new Date().toISOString(),
  });

  // Add system message
  dbStore.addMessage({
    id: 'msg-' + Math.random().toString(36).substring(2, 9),
    projectId,
    senderRole: 'ai_guardian',
    senderName: 'VeriMilestone AI Guardian',
    content: `Brankas Escrow berhasil didanai sebesar Rp ${amount.toLocaleString('id-ID')} melalui ${paymentChannel}. Dana dikunci dengan aman.`,
    isScopeCreep: false,
    createdAt: new Date().toISOString(),
  });

  return { success: true, message: 'Deposit escrow berhasil diamankan.', ledgerId };
}

export async function submitMilestoneDeliverable({
  milestoneId,
  deliverableUrl,
  deliverableNotes,
}: {
  milestoneId: string;
  deliverableUrl: string;
  deliverableNotes: string;
}) {
  const milestone = dbStore.getMilestoneById(milestoneId);
  if (!milestone) {
    throw new Error('Milestone tidak ditemukan.');
  }

  if (milestone.status !== 'escrow_funded' && milestone.status !== 'revision_requested') {
    throw new Error('Milestone harus berstatus terdanai atau direvisi untuk pengiriman.');
  }

  // Run AI Audit
  const auditReport = await auditDeliverableWithAI(milestone, deliverableUrl, deliverableNotes);

  milestone.deliverableUrl = deliverableUrl;
  milestone.deliverableNotes = deliverableNotes;
  milestone.aiAuditReport = auditReport;
  milestone.status = 'submitted';
  milestone.submittedAt = new Date().toISOString();
  dbStore.saveMilestone(milestone);

  // Add system message
  dbStore.addMessage({
    id: 'msg-' + Math.random().toString(36).substring(2, 9),
    projectId: milestone.projectId,
    senderRole: 'ai_guardian',
    senderName: 'VeriMilestone AI Guardian',
    content: `Hasil kerja untuk milestone "${milestone.title}" telah dikirim dan diaudit otomatis oleh AI. Skor Audit: ${auditReport.overallScore}/100. Menunggu verifikasi klien.`,
    isScopeCreep: false,
    createdAt: new Date().toISOString(),
  });

  return { success: true, auditReport };
}

export async function releaseMilestoneFunds({
  projectId,
  milestoneId,
  idempotencyKey,
}: {
  projectId: string;
  milestoneId: string;
  idempotencyKey: string;
}) {
  const existingLedger = dbStore.checkIdempotency(idempotencyKey);
  if (existingLedger) {
    return { success: true, message: 'Pencairan idempoten sudah diproses sebelumnya.' };
  }

  const project = dbStore.getProjectById(projectId);
  const milestone = dbStore.getMilestoneById(milestoneId);

  if (!project || !milestone) {
    throw new Error('Proyek atau Milestone tidak ditemukan.');
  }

  if (milestone.status !== 'submitted') {
    throw new Error('Pencairan ditolak: Milestone belum diserahkan (submitted).');
  }

  const amount = Number(milestone.amount);
  const escrowBefore = Number(project.escrowBalance);

  if (escrowBefore < amount) {
    throw new Error('Saldo escrow tidak mencukupi untuk pencairan milestone ini.');
  }

  const escrowAfter = escrowBefore - amount;
  const releasedBefore = Number(project.releasedAmount);
  const releasedAfter = releasedBefore + amount;

  // Update milestone
  milestone.status = 'verified_released';
  milestone.releasedAt = new Date().toISOString();
  dbStore.saveMilestone(milestone);

  // Update project balances
  project.escrowBalance = escrowAfter;
  project.releasedAmount = releasedAfter;
  
  // Check if all milestones are completed
  const allMilestones = dbStore.getMilestones(projectId);
  if (allMilestones.every(m => m.status === 'verified_released')) {
    project.status = 'completed';
  }
  dbStore.saveProject(project);

  // Ledger entry
  const ledgerId = 'led-' + Math.random().toString(36).substring(2, 9);
  dbStore.addLedgerEntry({
    id: ledgerId,
    projectId,
    milestoneId,
    entryType: 'milestone_release',
    paymentChannel: 'ESCROW_VAULT',
    idempotencyKey,
    amount,
    escrowBalanceBefore: escrowBefore,
    escrowBalanceAfter: escrowAfter,
    actorRole: 'client',
    notes: `Pencairan dana milestone "${milestone.title}" kepada freelancer`,
    createdAt: new Date().toISOString(),
  });

  // System message
  dbStore.addMessage({
    id: 'msg-' + Math.random().toString(36).substring(2, 9),
    projectId,
    senderRole: 'ai_guardian',
    senderName: 'VeriMilestone AI Guardian',
    content: `Dana sebesar Rp ${amount.toLocaleString('id-ID')} untuk milestone "${milestone.title}" telah diverifikasi dan dicairkan ke rekening freelancer.`,
    isScopeCreep: false,
    createdAt: new Date().toISOString(),
  });

  return { success: true, message: 'Dana berhasil dicairkan ke freelancer.' };
}

export async function requestMilestoneRevision({
  milestoneId,
  feedback,
}: {
  milestoneId: string;
  feedback: string;
}) {
  const milestone = dbStore.getMilestoneById(milestoneId);
  if (!milestone) {
    throw new Error('Milestone tidak ditemukan.');
  }

  if (milestone.status !== 'submitted') {
    throw new Error('Revisi hanya dapat diminta pada milestone yang berstatus submitted.');
  }

  milestone.status = 'revision_requested';
  dbStore.saveMilestone(milestone);

  dbStore.addMessage({
    id: 'msg-' + Math.random().toString(36).substring(2, 9),
    projectId: milestone.projectId,
    senderRole: 'client',
    senderName: 'Klien Proyek',
    content: `Permintaan Revisi untuk "${milestone.title}": ${feedback}`,
    isScopeCreep: false,
    createdAt: new Date().toISOString(),
  });

  return { success: true, message: 'Permintaan revisi dikirim ke freelancer.' };
}

export async function createAddOnMilestone({
  projectId,
  title,
  description,
  amount,
}: {
  projectId: string;
  title: string;
  description: string;
  amount: number;
}) {
  const project = dbStore.getProjectById(projectId);
  if (!project) throw new Error('Proyek tidak ditemukan.');

  const existingMilestones = dbStore.getMilestones(projectId);
  const newOrderIndex = existingMilestones.length + 1;

  const newMilestoneId = 'ms-addon-' + Math.random().toString(36).substring(2, 9);
  dbStore.saveMilestone({
    id: newMilestoneId,
    projectId,
    orderIndex: newOrderIndex,
    title: `[Add-On] ${title}`,
    description,
    amount,
    dueDate: new Date(Date.now() + 86400000 * 10).toISOString(),
    isAddOn: true,
    acceptanceCriteria: [
      { id: 'ac-add-1', label: 'Fitur/modul tambahan sesuai spesifikasi scope creep', passed: false },
      { id: 'ac-add-2', label: 'Berfungsi normal dan diuji tanpa error', passed: false },
    ],
    status: 'pending_deposit',
    createdAt: new Date().toISOString(),
  });

  project.totalBudget = Number(project.totalBudget) + amount;
  dbStore.saveProject(project);

  dbStore.addMessage({
    id: 'msg-' + Math.random().toString(36).substring(2, 9),
    projectId,
    senderRole: 'ai_guardian',
    senderName: 'VeriMilestone AI Guardian',
    content: `Milestone Add-On baru "${title}" senilai Rp ${amount.toLocaleString('id-ID')} telah dibuat berdasarkan deteksi scope-creep. Menunggu deposit dana oleh klien.`,
    isScopeCreep: false,
    createdAt: new Date().toISOString(),
  });

  return { success: true, milestoneId: newMilestoneId };
}
