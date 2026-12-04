import { createDb } from "./client";
import { seed } from "./seed";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");
const { db, close } = createDb(url);
await seed(db);
await close();
console.log("seeded (networks disabled, no deposit addresses, orders closed)");
