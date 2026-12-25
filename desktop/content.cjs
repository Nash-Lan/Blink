const path = require('node:path');
const { stat } = require('node:fs/promises');

const origin = 'blink://app';

function isAppUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'blink:' && parsed.host === 'app' && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

async function resolveContent(root, value) {
  if (!isAppUrl(value)) return null;
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(value).pathname);
  } catch {
    return null;
  }
  if (pathname.includes('\\') || pathname.includes('\0')) return null;
  const target = path.resolve(root, `.${pathname}`);
  const relative = path.relative(root, target);
  if (relative.startsWith('..') || path.isAbsolute(relative)) return null;
  try {
    if ((await stat(target)).isFile()) return target;
  } catch {}
  if (path.extname(pathname) || pathname.startsWith('/assets/') || pathname.startsWith('/_expo/')) return null;
  return path.join(root, 'index.html');
}

module.exports = { origin, isAppUrl, resolveContent };
