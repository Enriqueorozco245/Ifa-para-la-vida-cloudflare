export const OWNER_EMAIL = "enriqueorozcorubio245@gmail.com";

export type MembershipStatus = {
  authenticated: boolean;
  active: boolean;
  owner: boolean;
  email: string | null;
  expiresAt: string | null;
};

type SubscriberRow = {
  email: string;
  status: string;
  expires_at: string | null;
};

function normalizeEmail(email: string) {
  return email.trim().toLocaleLowerCase("en");
}

async function getDatabase() {
  const { env } = await import("cloudflare:workers");
  if (!env.DB) throw new Error("La base de datos de suscriptores no está disponible.");
  return env.DB;
}

export function isOwnerEmail(email: string) {
  return normalizeEmail(email) === OWNER_EMAIL;
}

export async function ensureSubscribersTable() {
  const database = await getDatabase();
  await database.prepare(`
    CREATE TABLE IF NOT EXISTS subscribers (
      email TEXT PRIMARY KEY,
      status TEXT NOT NULL DEFAULT 'active',
      expires_at TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `).run();
}

export async function getMembership(email: string | null): Promise<MembershipStatus> {
  if (!email) {
    return { authenticated: false, active: false, owner: false, email: null, expiresAt: null };
  }

  const normalized = normalizeEmail(email);
  if (isOwnerEmail(normalized)) {
    return { authenticated: true, active: true, owner: true, email: normalized, expiresAt: null };
  }

  try {
    await ensureSubscribersTable();
    const database = await getDatabase();
    const row = await database.prepare(
      "SELECT email, status, expires_at FROM subscribers WHERE email = ? LIMIT 1",
    )
      .bind(normalized)
      .first<SubscriberRow>();

    const notExpired = !row?.expires_at || new Date(row.expires_at).getTime() >= Date.now();
    return {
      authenticated: true,
      active: row?.status === "active" && notExpired,
      owner: false,
      email: normalized,
      expiresAt: row?.expires_at ?? null,
    };
  } catch {
    return { authenticated: true, active: false, owner: false, email: normalized, expiresAt: null };
  }
}

export async function listSubscribers() {
  await ensureSubscribersTable();
  const database = await getDatabase();
  const result = await database.prepare(
    "SELECT email, status, expires_at, created_at, updated_at FROM subscribers ORDER BY updated_at DESC",
  ).all();
  return result.results;
}

export async function countActiveSubscribers() {
  await ensureSubscribersTable();
  const database = await getDatabase();
  const row = await database.prepare(`
    SELECT COUNT(*) AS total
    FROM subscribers
    WHERE status = 'active'
      AND (expires_at IS NULL OR datetime(expires_at) >= datetime('now'))
  `).first<{ total: number | string }>();

  return Number(row?.total ?? 0);
}

export async function saveSubscriber(email: string, expiresAt: string | null) {
  await ensureSubscribersTable();
  const database = await getDatabase();
  const normalized = normalizeEmail(email);
  if (!normalized || !normalized.includes("@")) throw new Error("Correo electrónico inválido.");

  await database.prepare(`
    INSERT INTO subscribers (email, status, expires_at, updated_at)
    VALUES (?, 'active', ?, CURRENT_TIMESTAMP)
    ON CONFLICT(email) DO UPDATE SET
      status = 'active',
      expires_at = excluded.expires_at,
      updated_at = CURRENT_TIMESTAMP
  `)
    .bind(normalized, expiresAt)
    .run();
}

export async function deactivateSubscriber(email: string) {
  await ensureSubscribersTable();
  const database = await getDatabase();
  await database.prepare(
    "UPDATE subscribers SET status = 'inactive', updated_at = CURRENT_TIMESTAMP WHERE email = ?",
  )
    .bind(normalizeEmail(email))
    .run();
}
