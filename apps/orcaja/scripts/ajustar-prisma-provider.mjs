/**
 * Escolhe sqlite (localhost) ou postgresql (deploy) conforme DATABASE_URL.
 * Roda antes de prisma generate / db push no build e no start.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const schemaPath = path.join(raiz, "prisma", "schema.prisma");
const url = (process.env.DATABASE_URL || "file:./dev.db").trim();
const provider = /^postgres(ql)?:/i.test(url) ? "postgresql" : "sqlite";

let schema = readFileSync(schemaPath, "utf8");
const atual = schema.match(/provider\s*=\s*"(sqlite|postgresql)"/)?.[1];
if (atual !== provider) {
  schema = schema.replace(/provider\s*=\s*"(sqlite|postgresql)"/, `provider = "${provider}"`);
  writeFileSync(schemaPath, schema);
}