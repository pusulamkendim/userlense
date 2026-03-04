#!/usr/bin/env node
// Usage: node scripts/bump.mjs [major|minor|patch]
import { readFileSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dir = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dir, "..");

const PACKAGES = [
  "package.json",
  "packages/userlense-client/package.json",
  "packages/userlense-react/package.json",
  "packages/userlense-ui/package.json",
];

const kind = process.argv[2];
if (!["major", "minor", "patch"].includes(kind)) {
  console.error("Usage: node scripts/bump.mjs [major|minor|patch]");
  process.exit(1);
}

const rootPkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
const [maj, min, pat] = rootPkg.version.split(".").map(Number);

const next =
  kind === "major" ? `${maj + 1}.0.0`
  : kind === "minor" ? `${maj}.${min + 1}.0`
  : `${maj}.${min}.${pat + 1}`;

for (const rel of PACKAGES) {
  const path = resolve(root, rel);
  const pkg = JSON.parse(readFileSync(path, "utf8"));
  const prev = pkg.version;
  pkg.version = next;
  writeFileSync(path, JSON.stringify(pkg, null, 2) + "\n");
  console.log(`✓ ${rel}: ${prev} → ${next}`);
}

console.log(`\nBumped to ${next}. Commit and tag manually:`);
console.log(`  git add -A && git commit -m "chore: bump version to ${next}"`);
console.log(`  git tag v${next}`);
