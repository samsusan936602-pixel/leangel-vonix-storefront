import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import catalog from "../src/data/real-catalog.json" with { type: "json" };

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const chunksDirectory = path.join(root, "out", "_next", "static", "chunks");

async function findJavaScriptFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) return findJavaScriptFiles(target);
    return entry.isFile() && entry.name.endsWith(".js") ? [target] : [];
  }));
  return nested.flat();
}

const internalValues = new Set([
  "scraped-pending-license",
  "Pending commercial-use approval before launch",
  "commercial-publication",
  "evidenceReference",
]);

for (const product of catalog) {
  for (const value of Object.values(product.source ?? {})) {
    if (typeof value === "string" && value.length > 0) internalValues.add(value);
  }
}

const files = await findJavaScriptFiles(chunksDirectory);
const violations = [];
for (const file of files) {
  const content = await readFile(file, "utf8");
  for (const value of internalValues) {
    if (content.includes(value)) violations.push({ file: path.relative(root, file), value });
  }
}

if (violations.length > 0) {
  console.error("Public bundle contains internal catalog provenance:");
  for (const violation of violations.slice(0, 20)) {
    console.error(`- ${violation.file}: ${violation.value}`);
  }
  process.exitCode = 1;
} else {
  console.log(`Catalog bundle boundary passed across ${files.length} JavaScript chunks.`);
}
