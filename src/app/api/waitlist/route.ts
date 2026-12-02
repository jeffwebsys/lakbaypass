import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'node:fs';
import path from 'node:path';

export type PlatformChoice = 'ios' | 'android' | 'web' | 'all';

interface WaitlistEntry {
  email: string;
  platform: PlatformChoice;
  createdAt: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const VALID_PLATFORMS = new Set<PlatformChoice>(['ios', 'android', 'web', 'all']);

// In-memory fallback when running on read-only serverless filesystems
const memoryStore: WaitlistEntry[] = [];

async function readStore(filePath: string): Promise<WaitlistEntry[]> {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [...memoryStore];
  }
}

async function writeStore(filePath: string, entries: WaitlistEntry[]): Promise<void> {
  memoryStore.length = 0;
  memoryStore.push(...entries);
  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(entries, null, 2), 'utf8');
  } catch {
    // Gracefully fall back to in-memory store on read-only environments
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const rawEmail =
    typeof body === 'object' && body !== null && 'email' in body
      ? String((body as { email: unknown }).email)
      : '';
  const rawPlatform =
    typeof body === 'object' && body !== null && 'platform' in body
      ? String((body as { platform: unknown }).platform).toLowerCase()
      : 'ios';

  const email = rawEmail.trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: 'Please enter a valid email address.' },
      { status: 400 }
    );
  }

  const platform: PlatformChoice = VALID_PLATFORMS.has(rawPlatform as PlatformChoice)
    ? (rawPlatform as PlatformChoice)
    : 'ios';

  const dataFile = path.join(process.cwd(), '.data', 'waitlist.json');
  const entries = await readStore(dataFile);

  const existingIndex = entries.findIndex((item) => item.email === email);
  if (existingIndex !== -1) {
    return NextResponse.json({
      ok: true,
      status: 'already_joined',
      email,
      platform: entries[existingIndex].platform,
      position: existingIndex + 1,
    });
  }

  const nextEntries: WaitlistEntry[] = [
    ...entries,
    {
      email,
      platform,
      createdAt: new Date().toISOString(),
    },
  ];

  await writeStore(dataFile, nextEntries);

  return NextResponse.json({
    ok: true,
    status: 'joined',
    email,
    platform,
    position: nextEntries.length,
  });
}
