// node --test   The Google link check behind /healthz: the three states checkLink can report.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkLink, isLinked } from '../google.js';

const LINKED = { GOOGLE_TOKEN_JSON: JSON.stringify({ client_id: 'c', client_secret: 's', refresh_token: 'r' }) };

test('checkLink: no secret is "not linked", and no network call is made', async () => {
  let called = false;
  globalThis.fetch = async () => { called = true; throw new Error('must not be called'); };
  assert.equal(isLinked({}), false);
  assert.equal(await checkLink({}), 'not linked');
  assert.equal(await checkLink({ GOOGLE_TOKEN_JSON: '' }), 'not linked');
  assert.equal(called, false);
});

test('checkLink: a successful refresh-token exchange is "ok"', async () => {
  const seen = [];
  globalThis.fetch = async (url, init) => {
    seen.push({ url: String(url), body: String(init.body) });
    return Response.json({ access_token: 'tok', expires_in: 3600 });
  };
  assert.equal(await checkLink(LINKED), 'ok');
  assert.equal(seen.length, 1); // one token POST, no contact created
  assert.match(seen[0].url, /oauth2\.googleapis\.com\/token/);
  assert.match(seen[0].body, /grant_type=refresh_token/);
});

test('checkLink: a rejected refresh is "FAIL: <reason>", never a throw', async () => {
  globalThis.fetch = async () => Response.json({ error: 'invalid_grant' }, { status: 400 });
  assert.equal(await checkLink(LINKED), 'FAIL: Google token refresh failed: 400 invalid_grant');
});

test('checkLink: a malformed secret and a network error both report FAIL', async () => {
  globalThis.fetch = async () => Response.json({ access_token: 'tok' });
  assert.match(await checkLink({ GOOGLE_TOKEN_JSON: 'not json' }), /^FAIL: /);
  globalThis.fetch = async () => { throw new Error('connection reset'); };
  assert.equal(await checkLink(LINKED), 'FAIL: connection reset');
});

test('createContact: a 400 on the full body retries once with the minimal body', async () => {
  const { createContact } = await import('../google.js');
  const bodies = [];
  globalThis.fetch = async (url, init) => {
    if (String(url).includes('oauth2.googleapis.com')) return Response.json({ access_token: 'x' });
    bodies.push(JSON.parse(init.body));
    if (bodies.length === 1) return Response.json({ error: { message: 'Invalid url' } }, { status: 400 });
    return Response.json({ resourceName: 'people/c123' });
  };
  const rn = await createContact(LINKED, { full_name: 'Treacious Lim', title: 'Director', emails: ['sales@customtrea.com'], website: 'shopwith-trea.com', address: '11 Yishun Industrial Street 1' });
  assert.equal(rn, 'people/c123');
  assert.equal(bodies.length, 2);
  assert.ok(bodies[0].urls && bodies[0].addresses); // full body first
  assert.equal(bodies[1].urls, undefined); // minimal retry drops the arguable fields
  assert.equal(bodies[1].addresses, undefined);
  assert.ok(bodies[1].names && bodies[1].emailAddresses);
});

test('createContact: a non-400 failure is not retried', async () => {
  const { createContact } = await import('../google.js');
  let creates = 0;
  globalThis.fetch = async (url) => {
    if (String(url).includes('oauth2.googleapis.com')) return Response.json({ access_token: 'x' });
    creates++;
    return Response.json({ error: { message: 'backend error' } }, { status: 500 });
  };
  await assert.rejects(() => createContact(LINKED, { full_name: 'Tan' }), /500/);
  assert.equal(creates, 1);
});
