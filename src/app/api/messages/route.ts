import { NextResponse } from 'next/server';
import { dbStore } from '@/db/store';
import { analyzeMessageForScopeCreep } from '@/services/ai-engine';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { projectId, senderRole, senderName, content } = body;

    if (!projectId || !senderRole || !senderName || !content) {
      return NextResponse.json({ success: false, error: 'Data pesan tidak lengkap.' }, { status: 400 });
    }

    const project = dbStore.getProjectById(projectId);
    const milestones = dbStore.getMilestones(projectId);

    let isScopeCreep = false;
    let scopeCreepData = null;

    if (senderRole === 'client' && project) {
      const creepAnalysis = await analyzeMessageForScopeCreep(project.title, milestones, content, senderRole);
      if (creepAnalysis.isScopeCreep) {
        isScopeCreep = true;
        scopeCreepData = creepAnalysis;
      }
    }

    const messageId = 'msg-' + Math.random().toString(36).substring(2, 9);
    const newMessage = {
      id: messageId,
      projectId,
      senderRole,
      senderName,
      content,
      isScopeCreep,
      scopeCreepData,
      createdAt: new Date().toISOString(),
    };

    dbStore.addMessage(newMessage);

    // If scope creep detected, also post an AI Guardian warning message
    if (isScopeCreep) {
      dbStore.addMessage({
        id: 'msg-guard-' + Math.random().toString(36).substring(2, 9),
        projectId,
        senderRole: 'ai_guardian',
        senderName: 'VeriMilestone AI Guardian (Scope-Creep Guard)',
        content: `⚠️ **Peringatan Scope-Creep Terdeteksi!**\nPesan klien terdeteksi meminta penambahan di luar milestone kontrak awal.\n\n*Alasan:* ${scopeCreepData?.reason}\n*Estimasi Biaya Tambahan:* Rp ${Number(scopeCreepData?.estimatedCostIdr || 2500000).toLocaleString('id-ID')}\n*Solusi:* Gunakan tombol di bawah chat untuk langsung membuat Milestone Add-On.`,
        isScopeCreep: true,
        scopeCreepData,
        createdAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({ success: true, message: newMessage, isScopeCreep, scopeCreepData });
  } catch (error: any) {
    console.error('Send message error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Gagal mengirim pesan.' }, { status: 500 });
  }
}
