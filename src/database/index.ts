import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { Invoices, Customers } from '@/database/schema';

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not configured");
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 15
});

export const db = drizzle(pool,{
    schema: {
        Invoices,
        Customers
    }
});