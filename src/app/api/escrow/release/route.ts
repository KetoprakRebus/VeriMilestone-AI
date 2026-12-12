import { NextResponse } from 'next/server';
import { releaseMilestoneFunds } from '@/services/escrow-service';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { projectId, milestoneId, idempotencyKey } = body;

    if (!projectId || !milestoneId || !idempotencyKey) {
      return NextResponse.json({ success: false, error: 'Data pencairan tidak lengkap.' }, { status: 400 });
    }

    const result = await releaseMilestoneFunds({
      projectId,
      milestoneId,
      idempotencyKey,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Release error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Gagal mencairkan dana escrow.' }, { status: 409 });
  }
}
