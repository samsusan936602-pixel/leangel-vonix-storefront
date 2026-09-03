import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)));
const targets = ["src", "server", "deploy", "package.json", ".env.example"];
const forbidden = /stripe|STRIPE_|BREVO_API_KEY|api\/stripe|js\.stripe\.com/i;

async function walk(path) {
  let entries;
  try {
    entries = await readdir(path, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  const files = [];
  for (const entry of entries) {
    const entryPath = join(path, entry.name);
    if (entry.isDirectory()) files.push(...await walk(entryPath));
    else files.push(entryPath);
  }
  return files;
}

const files = [];
for (const target of targets) {
  const path = join(root, target);
  files.push(...(target.includes(".") ? [path] : await walk(path)));
}

const matches = [];
for (const file of files) {
  const content = await readFile(file, "utf8");
  if (forbidden.test(content)) matches.push(relative(root, file));
}

if (matches.length) {
  console.error(`Stripe references found in: ${matches.join(", ")}`);
  process.exit(1);
}
console.log("Stripe removal audit passed.");
