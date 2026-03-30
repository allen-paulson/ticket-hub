import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

const globalForDb = globalThis as typeof globalThis & {
  _postgresClient?: ReturnType<typeof postgres>
}

const client =
  globalForDb._postgresClient ??
  postgres(process.env.DATABASE_URL!, {
    // Keep the dev pool tiny to avoid exhausting limited Postgres plans.
    max: process.env.NODE_ENV === 'production' ? 10 : 1,
    // Works better with transaction poolers used by hosted Postgres providers.
    prepare: false,
  })

if (process.env.NODE_ENV !== 'production') {
  globalForDb._postgresClient = client
}

export const db = drizzle(client, { schema })
