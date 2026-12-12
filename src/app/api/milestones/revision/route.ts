import { NextResponse } from 'next/server';
import { requestMilestoneRevision } from '@/services/escrow-service';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { milestoneId, feedback } = body;

    if (!milestoneId || !feedback) {
      return NextResponse.json({ success: false, error: 'Data revisi tidak lengkap.' }, { status: 400 });
    }

    const result = await requestMilestoneRevision({ milestoneId, feedback });
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Revision error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Gagal meminta revisi.' }, { status: 500 });
  }
}
