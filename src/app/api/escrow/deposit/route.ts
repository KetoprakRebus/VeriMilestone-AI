import { NextResponse } from 'next/server';
import { depositMilestoneEscrow } from '@/services/escrow-service';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { projectId, milestoneId, paymentChannel, idempotencyKey } = body;

    if (!projectId || !milestoneId || !paymentChannel || !idempotencyKey) {
      return NextResponse.json({ success: false, error: 'Data deposit tidak lengkap.' }, { status: 400 });
    }

    const result = await depositMilestoneEscrow({
      projectId,
      milestoneId,
      paymentChannel,
      idempotencyKey,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Deposit error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Gagal melakukan deposit escrow.' }, { status: 500 });
  }
}
