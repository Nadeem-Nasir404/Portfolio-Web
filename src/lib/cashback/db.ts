import "server-only"

import { attachDatabasePool } from "@vercel/functions"
import postgres from "postgres"

import { defaultFirmRates } from "./config"

type Sql = postgres.Sql

const globalForDb = globalThis as unknown as {
  cashbackSql?: Sql
  cashbackSchema?: Promise<void>
}

function connectionString() {
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL
  if (!url) throw new Error("DATABASE_URL is not set")
  return url
}

function client(): Sql {
  if (!globalForDb.cashbackSql) {
    const sql = postgres(connectionString(), {
      max: 3,
      // Short, so idle sockets close soon after a request instead of sitting open while
      // the function is suspended (see attachDatabasePool below).
      idle_timeout: 5,
      // Neon suspends when idle and can take well over 10s to wake.
      connect_timeout: 30,
      // Drop old sockets so a resumed function doesn't write into a dead one.
      max_lifetime: 5 * 60,
      // Neon's pooled URL runs PgBouncer in transaction mode.
      prepare: false,
      onnotice: () => {},
    })
    // Vercel suspends idle function instances, and timers stop while they are suspended.
    // Sockets left open across a suspension came back as CONNECT_TIMEOUT or CONNECTION_CLOSED
    // on the next request, within a second of it starting. This keeps the instance awake
    // until idle connections have closed, so the next request always opens fresh ones.
    attachDatabasePool(sql)
    globalForDb.cashbackSql = sql
  }
  return globalForDb.cashbackSql
}

const schema = /* sql */ `
create table if not exists cb_buyers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  password_hash text not null,
  status text not null default 'pending' check (status in ('pending','active','disabled')),
  reset_token_hash text,
  reset_expires_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists cb_buyers_email_idx on cb_buyers (lower(email));

create table if not exists cb_entries (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references cb_buyers(id) on delete cascade,
  purchase_date date not null,
  firm text not null,
  account_size_cents bigint not null,
  amount_paid_cents bigint not null,
  order_id text not null,
  receipt_path text not null,
  receipt_type text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists cb_entries_buyer_idx on cb_entries (buyer_id, purchase_date, created_at);
-- Order IDs are unique per firm. Receipts we could not read store '' until the admin fills them in.
drop index if exists cb_entries_order_idx;
create unique index if not exists cb_entries_order_key on cb_entries (lower(firm), lower(order_id))
  where firm <> '' and order_id <> '';
alter table cb_entries add column if not exists ai_read jsonb;
alter table cb_entries add column if not exists buyer_edits jsonb;

-- Receipts read by the AI but not submitted yet. Cleared on submit or after a day.
create table if not exists cb_receipt_reads (
  id uuid primary key,
  buyer_id uuid not null references cb_buyers(id) on delete cascade,
  receipt_path text not null,
  receipt_type text not null,
  ai_read jsonb,
  created_at timestamptz not null default now()
);

alter table cb_entries add column if not exists paid_rate_bp int;
alter table cb_entries add column if not exists paid_cashback_cents bigint;
-- The same screenshot can only be in one live entry.
alter table cb_entries add column if not exists receipt_hash text;
alter table cb_receipt_reads add column if not exists receipt_hash text;
create unique index if not exists cb_entries_receipt_key on cb_entries (receipt_hash)
  where receipt_hash is not null and status <> 'rejected';

alter table cb_buyers add column if not exists payout_network text;
alter table cb_buyers add column if not exists payout_address text;
alter table cb_buyers add column if not exists payout_updated_at timestamptz;

create table if not exists cb_firm_rates (
  firm_id text primary key,
  first_bp int not null check (first_bp between 0 and 10000),
  repeat_bp int not null check (repeat_bp between 0 and 10000),
  updated_at timestamptz not null default now()
);
insert into cb_firm_rates (firm_id, first_bp, repeat_bp) values
${Object.entries(defaultFirmRates)
  .map(([id, r]) => `  ('${id}', ${r.firstBp}, ${r.repeatBp})`)
  .join(",\n")}
on conflict (firm_id) do nothing;

-- A buyer's own rate at one firm, an exception to cb_firm_rates. No row means the firm rate applies.
create table if not exists cb_buyer_rates (
  buyer_id uuid not null references cb_buyers(id) on delete cascade,
  firm_id text not null,
  rate_bp int not null check (rate_bp between 0 and 10000),
  updated_at timestamptz not null default now(),
  primary key (buyer_id, firm_id)
);
-- rate_bp is the first-buy rate; repeat_bp the rate on later buys. Rows saved before repeat_bp
-- existed used one rate for every buy, so they get the same rate for later buys.
alter table cb_buyer_rates add column if not exists repeat_bp int check (repeat_bp between 0 and 10000);
update cb_buyer_rates set repeat_bp = rate_bp where repeat_bp is null;

alter table cb_buyers add column if not exists username text;
alter table cb_buyers add column if not exists x_handle text;
alter table cb_buyers add column if not exists approved_at timestamptz;
alter table cb_buyers add column if not exists admin_note text;
alter table cb_entries add column if not exists admin_note text;
alter table cb_entries add column if not exists reject_reason text;
alter table cb_entries add column if not exists payout_tx text;
create unique index if not exists cb_buyers_username_idx on cb_buyers (lower(username));

create table if not exists cb_sessions (
  id_hash text primary key,
  kind text not null check (kind in ('admin','buyer')),
  buyer_id uuid references cb_buyers(id) on delete cascade,
  expires_at timestamptz not null
);

create table if not exists cb_hits (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists cb_hits_idx on cb_hits (key, at);

create table if not exists cb_deal_emails (
  email text primary key,
  created_at timestamptz not null default now()
);

-- One row per click on a firm's referral link. path is the page it was clicked on.
create table if not exists cb_clicks (
  firm_id text not null,
  path text not null default '',
  at timestamptz not null default now()
);
create index if not exists cb_clicks_at_idx on cb_clicks (at);
`

/**
 * Bump this whenever the schema text above changes. The database remembers the last version
 * it was set up to, so cold starts skip the setup (and its table locks) when nothing changed.
 */
const SCHEMA_VERSION = 5

/** Any fixed number: one setup at a time across every instance. */
const SETUP_LOCK_KEY = 7_204_311

/** Below the 30s function limit, so a stuck setup fails here and closes its connection. */
const SETUP_TIMEOUT_MS = 25_000

async function schemaVersion(sql: Sql) {
  try {
    const [row] = await sql<{ version: number }[]>`select version from cb_schema_version where id = 1`
    return row?.version ?? 0
  } catch (error) {
    // 42P01: the version table doesn't exist yet.
    if ((error as { code?: string }).code === "42P01") return 0
    throw error
  }
}

/**
 * Runs the schema once per version, not on every cold start. Each run of the schema takes
 * ACCESS EXCLUSIVE locks on the main tables, and after a deploy many new instances used to
 * run it at once, queuing behind each other (and sometimes deadlocking) until requests timed out.
 */
async function ensureSchema(sql: Sql) {
  if ((await schemaVersion(sql)) >= SCHEMA_VERSION) return
  await sql.begin(async (tx) => {
    // Give up quickly instead of waiting behind another session's locks.
    await tx.unsafe("set local lock_timeout = '8s'")
    // Only one instance sets up; the others wait here, then see the new version and skip.
    await tx.unsafe(`select pg_advisory_xact_lock(${SETUP_LOCK_KEY})`)
    await tx.unsafe("create table if not exists cb_schema_version (id int primary key, version int not null)")
    const [row] = await tx<{ version: number }[]>`select version from cb_schema_version where id = 1`
    if ((row?.version ?? 0) >= SCHEMA_VERSION) return
    await tx.unsafe(schema)
    await tx`
      insert into cb_schema_version (id, version) values (1, ${SCHEMA_VERSION})
      on conflict (id) do update set version = excluded.version
    `
  })
}

/** Returns the SQL client after making sure the tables are set up, once per process. */
export async function db(): Promise<Sql> {
  const sql = client()
  if (!globalForDb.cashbackSchema) {
    // postgres.js has no query timeout: a lock or dead socket here would hang every request on this instance.
    let timer: NodeJS.Timeout | undefined
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("Database setup timed out")), SETUP_TIMEOUT_MS)
    })
    globalForDb.cashbackSchema = Promise.race([ensureSchema(sql), timeout]).then(
      () => clearTimeout(timer),
      (error) => {
        clearTimeout(timer)
        globalForDb.cashbackSchema = undefined
        globalForDb.cashbackSql = undefined
        void sql.end({ timeout: 0 })
        throw error
      },
    )
  }
  await globalForDb.cashbackSchema
  return sql
}

/**
 * Records an attempt first, then counts, so parallel requests can't all slip under
 * the limit. A refused attempt is removed again, so it doesn't extend a lockout.
 * Call release() to take back an attempt that shouldn't count (a successful login).
 */
export async function takeHit(key: string, max: number, windowMinutes: number) {
  const sql = await db()
  const [{ at }] = await sql<{ at: string }[]>`insert into cb_hits (key) values (${key}) returning at::text as at`
  const release = async () => {
    await sql`delete from cb_hits where key = ${key} and at = ${at}::timestamptz`
  }
  const [{ count }] = await sql<{ count: number }[]>`
    select count(*)::int as count from cb_hits
    where key = ${key} and at > now() - make_interval(mins => ${windowMinutes})
  `
  const ok = count <= max
  if (!ok) await release()
  // Keep the table small.
  if (Math.random() < 0.05) await sql`delete from cb_hits where at < now() - interval '2 days'`
  return { ok, release }
}
