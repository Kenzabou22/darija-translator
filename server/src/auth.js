import crypto from 'node:crypto';

const digest = (s) => crypto.createHash('sha256').update(s).digest();
const safeEqual = (a, b) => crypto.timingSafeEqual(digest(a), digest(b));

/** Parse "user1:pass1,user2:pass2" into { user1: 'pass1', ... } */
export function parseUsers(raw = '') {
  return Object.fromEntries(
    raw.split(',').filter(Boolean).map((p) => {
      const i = p.indexOf(':');
      return [p.slice(0, i), p.slice(i + 1)];
    })
  );
}

/** HTTP Basic authentication middleware (RFC 7617). */
export function basicAuth({ users, realm = 'Darija Translator' }) {
  return (req, res, next) => {
    const header = req.headers.authorization || '';
    if (header.startsWith('Basic ')) {
      const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
      const i = decoded.indexOf(':');
      const user = decoded.slice(0, i);
      const pass = decoded.slice(i + 1);
      if (i > 0 && Object.hasOwn(users, user) && safeEqual(pass, users[user])) {
        req.user = user;
        return next();
      }
    }
    res
      .set('WWW-Authenticate', `Basic realm="${realm}", charset="UTF-8"`)
      .status(401)
      .json({ error: 'Unauthorized' });
  };
}
