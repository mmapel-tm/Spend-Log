import pg from "pg"

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  console.error("DATABASE_URL is not set. Add it to .env (local) or Vercel Environment Variables.")
}
const isLocal =
  connectionString &&
  (connectionString.includes("localhost") || connectionString.includes("127.0.0.1"))

const pool = new pg.Pool({
  connectionString,
  ssl: isLocal ? false : { rejectUnauthorized: false },
  max: 3
})

export async function setupTables() {
  await pool.query(`
    create table if not exists visitors (
      visitor_id text primary key,
      created_at timestamptz default now()
    )
  `)

  await pool.query(`
    create table if not exists categories (
      id serial primary key,
      visitor_id text not null references visitors(visitor_id) on delete cascade,
      name text not null,
      unique (visitor_id, name)
    )
  `)

  await pool.query(`
    create table if not exists expenses (
      id serial primary key,
      visitor_id text not null references visitors(visitor_id) on delete cascade,
      category_id integer not null references categories(id) on delete restrict,
      amount numeric(12, 2) not null check (amount > 0),
      description text not null default '',
      expense_date date not null,
      created_at timestamptz default now()
    )
  `)
}

export default pool
