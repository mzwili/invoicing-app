import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { Invoices, Customers } from '@/database/schema';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // Keep SSL enabled for hosted databases; Compose explicitly disables it locally.
    ssl: process.env.DATABASE_SSL === "false" ? false : { rejectUnauthorized: false },
    max: 15
});

export const db = drizzle(pool,{
    schema: {
        Invoices,
        Customers
    }
});