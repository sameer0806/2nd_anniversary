const json = { 'Content-Type': 'application/json' };

export async function checkSession() {
  try {
    const r = await fetch('/api/session', { credentials: 'same-origin' });
    const j = await r.json();
    return !!j.authenticated;
  } catch {
    return false;
  }
}

export async function unlock(password) {
  try {
    const r = await fetch('/api/unlock', {
      method: 'POST',
      headers: json,
      credentials: 'same-origin',
      body: JSON.stringify({ password }),
    });
    let j = {};
    try {
      j = await r.json();
    } catch {
      /* non-JSON error body */
    }
    return { ok: r.ok && j.ok === true, status: r.status, error: j.error, message: j.message };
  } catch {
    return { ok: false, status: 0, error: 'network' };
  }
}

export async function fetchLetter() {
  const r = await fetch('/api/letter', { credentials: 'same-origin' });
  if (!r.ok) throw new Error('unauthorized');
  const j = await r.json();
  return { blocks: j.letter, highlights: j.highlights || [] };
}
