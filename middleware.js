// TEMPORARY — password gate for the private /preview section.
// Delete this file together with the /preview folder before launch (see README.md).
//
// Runs on every request so that odd spellings of the path (case, doubled
// slashes, percent-encoding) cannot slip past a narrower matcher. Anything that
// is not under /preview passes straight through.

const USERNAME = 'aariz';
const encoder = new TextEncoder();

function isProtected(pathname) {
  let path = pathname;
  // Decode repeatedly so double-encoded paths are judged by what they resolve to.
  for (let i = 0; i < 3; i += 1) {
    try {
      const decoded = decodeURIComponent(path);
      if (decoded === path) break;
      path = decoded;
    } catch {
      return true; // undecodable path: fail closed
    }
  }
  path = path.replace(/\\/g, '/').replace(/\/+/g, '/').toLowerCase();
  return path === '/preview' || path.startsWith('/preview/') || path.includes('/preview/');
}

async function sha256(text) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(text)));
}

// Compares two equal-length digests without stopping at the first difference.
function sameBytes(a, b) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i % b.length];
  return diff === 0;
}

function deny(status, message) {
  const headers = {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow',
  };
  if (status === 401) headers['WWW-Authenticate'] = 'Basic realm="Preview", charset="UTF-8"';
  return new Response(message, { status, headers });
}

export default async function middleware(request) {
  const { pathname } = new URL(request.url);
  if (!isProtected(pathname)) return undefined; // not ours: continue

  const expected = process.env.PREVIEW_PASSWORD;
  if (!expected) return deny(503, 'Preview is unavailable.'); // fail closed

  const match = /^Basic\s+(.+)$/i.exec(request.headers.get('authorization') || '');
  if (!match) return deny(401, 'Sign in to view the preview.');

  let decoded;
  try {
    decoded = new TextDecoder().decode(Uint8Array.from(atob(match[1]), (c) => c.charCodeAt(0)));
  } catch {
    return deny(401, 'Sign in to view the preview.');
  }
  const split = decoded.indexOf(':');
  if (split < 0) return deny(401, 'Sign in to view the preview.');

  const [user, wantUser, pass, wantPass] = await Promise.all([
    sha256(decoded.slice(0, split)),
    sha256(USERNAME),
    sha256(decoded.slice(split + 1)),
    sha256(expected),
  ]);
  const userOk = sameBytes(user, wantUser);
  const passOk = sameBytes(pass, wantPass);
  if (!(userOk & passOk)) return deny(401, 'Sign in to view the preview.');

  return undefined; // signed in: continue to the static file
}
