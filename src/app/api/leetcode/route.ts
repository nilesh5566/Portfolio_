import { NextResponse } from 'next/server';
import { getLeetCode } from '@/lib/leetcode';
import { person } from '@/data/profile';

export const revalidate = 3600;

export async function GET() {
  const data = await getLeetCode(person.leetcodeUser);
  return NextResponse.json(data, { headers: { 'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400' } });
}
