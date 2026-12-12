import { NextResponse } from 'next/server';
import { createAddOnMilestone } from '@/services/escrow-service';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { projectId, title, description, amount } = body;

    if (!projectId || !title || !description || !amount) {
      return NextResponse.json({ success: false, error: 'Data add-on milestone tidak lengkap.' }, { status: 400 });
    }

    const result = await createAddOnMilestone({
      projectId,
      title,
      description,
      amount: Number(amount),
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Add-on creation error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Gagal membuat milestone add-on.' }, { status: 500 });
  }
}
