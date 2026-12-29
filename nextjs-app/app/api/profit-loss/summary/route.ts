import { NextResponse } from 'next/server';
import { profitReport } from '@/lib/profitReport';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const period = new URL(request.url).searchParams.get('period') ?? 'monthly';
  if (!['daily', 'monthly'].includes(period))
    return NextResponse.json({ error: 'Expected daily or monthly' }, { status: 400 });
  return NextResponse.json((await profitReport(period))[0]);
}
