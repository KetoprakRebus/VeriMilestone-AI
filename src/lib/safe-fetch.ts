import { NextResponse } from 'next/server';

export async function safeFetchJson(input: RequestInfo, init?: RequestInit) {
  try {
    const res = await fetch(input, init);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      const text = await res.text();
      console.error('Non-JSON response received:', text.substring(0, 200));
      return { success: false, error: 'Server mengembalikan respons non-JSON. Periksa log konsol.' };
    }
    const data = await res.json();
    return data;
  } catch (err: any) {
    console.error('Safe fetch error:', err);
    return { success: false, error: err.message || 'Gagal terhubung ke server.' };
  }
}
