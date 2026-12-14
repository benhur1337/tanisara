import "server-only";

import {
  createSession as createSessionCore,
  verifySession as verifySessionCore,
  deleteSession,
  SESSION_COOKIE,
} from "papacms-auth";

const SESSION_SECRET = process.env.SESSION_SECRET!;

export { SESSION_COOKIE, deleteSession };

export function createSession(username: string) {
  return createSessionCore(username, SESSION_SECRET);
}

export function verifySession() {
  return verifySessionCore(SESSION_SECRET);
}
