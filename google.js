// Google Contacts over REST (People API, no SDK). Optional: without the GOOGLE_TOKEN_JSON secret, contacts are kept
// in the bot's own database only. The secret is the authorized-user JSON (client_id, client_secret, refresh_token)
// that authorize_google.py writes to token.json. A short-lived access token is fetched per call.

const API = 'https://people.googleapis.com/v1/people:createContact';

export const isLinked = (env) => Boolean(env.GOOGLE_TOKEN_JSON);

async function accessToken(env) {
  const t = JSON.parse(env.GOOGLE_TOKEN_JSON);
  const res = await fetch(t.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: t.client_id, client_secret: t.client_secret, refresh_token: t.refresh_token, grant_type: 'refresh_token' }),
    signal: AbortSignal.timeout(10000)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) throw new Error(`Google token refresh failed: ${res.status} ${data.error || ''}`.trim());
  return data.access_token;
}

// For /healthz: is the Google link usable right now? One refresh-token exchange, no contact created.
// 'not linked' (no secret — a supported configuration, not a failure), 'ok', or 'FAIL: <reason>'.
export async function checkLink(env) {
  if (!isLinked(env)) return 'not linked';
  try {
    await accessToken(env);
    return 'ok';
  } catch (err) {
    return `FAIL: ${err.message}`;
  }
}

// "Tan Wei Ming" -> given "Tan Wei", family "Ming" (same split the People API form uses for a single name field).
function splitName(fullName) {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { givenName: parts[0] || '', familyName: '' };
  return { givenName: parts.slice(0, -1).join(' '), familyName: parts[parts.length - 1] };
}

// Cards print bare domains ("shopwith-trea.com"); the People API wants a real URL. Normalise, and
// drop anything that still doesn't look like a domain rather than let one bad field sink the contact.
export function normalizeUrl(value) {
  const v = String(value || '').trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  return /^[^\s]+\.[^\s]{2,}$/.test(v) ? `https://${v}` : null;
}

export function personBody(card) {
  const body = {};
  const name = splitName(card.full_name);
  if (name.givenName || name.familyName) body.names = [name];
  const org = {};
  if (card.organization) org.name = card.organization;
  if (card.title) org.title = card.title;
  if (Object.keys(org).length) body.organizations = [org];
  if (card.phones?.length) body.phoneNumbers = card.phones.map((value) => ({ value }));
  const emails = (card.emails || []).filter((v) => /^\S+@\S+\.\S+$/.test(String(v || '').trim()));
  if (emails.length) body.emailAddresses = emails.map((value) => ({ value }));
  const url = normalizeUrl(card.website);
  if (url) body.urls = [{ value: url }];
  if (card.address) body.addresses = [{ formattedValue: card.address }];
  body.biographies = [{ value: 'Added via Card Connect (Telegram bot)', contentType: 'TEXT_PLAIN' }];
  return body;
}

// The fields Google is least likely to argue with. Used when the full body is refused, so one
// malformed card field (a bare-domain website, an odd address) can't keep the contact out entirely.
function minimalBody(card) {
  const full = personBody(card);
  const body = { biographies: full.biographies };
  for (const k of ['names', 'phoneNumbers', 'emailAddresses']) if (full[k]) body[k] = full[k];
  return body;
}

async function postContact(env, body) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { Authorization: `Bearer ${await accessToken(env)}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(`Google Contacts create failed: ${res.status} ${data.error?.message || ''}`.trim());
    err.status = res.status;
    throw err;
  }
  return data.resourceName || null;
}

// Creates the contact and returns its People API resource name ("people/c123…"). A 400 from the
// full body retries once with the minimal body; the contact landing matters more than every field.
export async function createContact(env, card) {
  try {
    return await postContact(env, personBody(card));
  } catch (err) {
    if (err.status !== 400) throw err;
    return postContact(env, minimalBody(card));
  }
}
