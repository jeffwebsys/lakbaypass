import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '../route';

function makeRequest(payload: unknown) {
  return new NextRequest('http://localhost:3000/api/waitlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

describe('POST /api/waitlist', () => {
  it('rejects malformed email addresses with 400', async () => {
    const res = await POST(makeRequest({ email: 'not-an-email', platform: 'ios' }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.ok).toBe(false);
  });

  it('accepts a valid email and returns 200', async () => {
    const uniqueEmail = `driver+${Date.now()}@lakbaypass.ph`;
    const res = await POST(makeRequest({ email: uniqueEmail, platform: 'android' }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.email).toBe(uniqueEmail);
    expect(body.platform).toBe('android');
  });
});
