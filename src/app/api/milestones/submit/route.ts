import { NextResponse } from 'next/server';
import { submitMilestoneDeliverable } from '@/services/escrow-service';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { milestoneId, deliverableUrl, deliverableNotes } = body;

    if (!milestoneId || !deliverableUrl || !deliverableNotes) {
      return NextResponse.json({ success: false, error: 'Data deliverable tidak lengkap.' }, { status: 400 });
    }

    const result = await submitMilestoneDeliverable({
      milestoneId,
      deliverableUrl,
      deliverableNotes,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Submit deliverable error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Gagal mengirim deliverable.' }, { status: 500 });
  }
}
