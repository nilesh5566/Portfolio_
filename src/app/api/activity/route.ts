import { NextResponse } from 'next/server';
import { getActivity } from '@/lib/activity';
import { person } from '@/data/profile';

// Cached on the server for 2 minutes, so every visitor shares one set of GitHub calls.
export const revalidate = 120;

export async function GET() {
  const data = await getActivity(person.githubUser);
  return NextResponse.json(data, { headers: { 'Cache-Control': 's-maxage=120, stale-while-revalidate=600' } });
}
