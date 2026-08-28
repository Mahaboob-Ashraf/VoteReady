import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const encodedProhibitedTerms = [
  "c2FsZWVt",
  "c2FsaW0=",
  "cGFzaGE=",
  "YmFzaGE=",
  "bW9oYW1tZWQ=",
  "bW9oYW1tYWQ=",
  "bW9oZA==",
  "YWJkdWw=",
  "YWJkdXI=",
  "cmFobWFu",
  "cmVobWFu",
  "cmFoZWVt",
  "4LCu4LC54LCu4LGN4LCu4LCm4LGN",
  "4LCu4LGK4LC54LCu4LGN4LCu4LCm4LGN",
  "4LC44LCy4LGA4LCC",
  "4LCq4LC+4LC34LC+",
  "4LCs4LC+4LC34LC+",
  "4LCF4LCs4LGN4LCm4LGB4LCy4LGN",
  "4LCF4LCs4LGN4LCm4LGB4LCw4LGN",
  "c2F5ZWVkYSBiZWd1bQ==",
  "c2hhaWsgaW10aXlheg==",
  "c2hhaWsgeW91c3Vm",
  "Z29sbGEgcGFsbGkgc2Fyb2ph",
  "Z29sbGEgcGFsbGkgbWFsbGVzaGFt",
  "YmFuZGFyaSBsYWtzaG1pIG5hcmF5YW5h",
  "YmFuZGFyaSB2ZW5rYXRlc3dhcmEgcmFv",
  "a290YSByZWRkeSBhbml0aGE=",
  "a290YSByZWRkeSByYW11bHU=",
  "cG9ubmFsYSBzaGVrYXI=",
  "cG9ubmFsYSBuYXJhc2ltaGFsdQ==",
  "eWFkYXYgbWFkaHU=",
  "eWFkYXYga3Jpc2huYQ==",
  "bmFndWxhIGxha3NobWk=",
  "bmFndWxhIHNoYW5rYXJhaWFo",
];

const approvedFixtureHashes = new Map([
  ["legacy-roll-telugu.png", "3c6c28d7d3b37b49bd748cfba73e905b44bea6c0262403bf2b2ba03d9416c41f"],
  ["sir-notice-incomplete.png", "51d4e2b68a26eb671391cd806344f9a13ba2cdec1a4847fafb6531a655589d5d"],
  ["sir-notice-complete.png", "75668c971c7feb23e46918994a8541e2fd3409c5c35c986105aac4be880644cd"],
]);
const textExtensions = new Set([".ts", ".tsx", ".md", ".json", ".mjs", ".prisma", ".sql", ".txt"]);
const scanRoots = ["src", "prisma", "tests", "e2e", "docs", "scripts"];
const rootFiles = ["README.md", "AGENTS.md", "CLAUDE.md", "package.json", ".env.example"];
const approvedSyntheticPhoneDigits = new Set(["9000000001"]);

async function collectTextFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return collectTextFiles(entryPath);
      return textExtensions.has(path.extname(entry.name)) ? [entryPath] : [];
    }),
  );
  return files.flat();
}

async function main() {
  const prohibitedTerms = encodedProhibitedTerms.map((term) =>
    Buffer.from(term, "base64").toString("utf8").toLocaleLowerCase("en"),
  );
  const nestedFiles = (await Promise.all(scanRoots.map(collectTextFiles))).flat();
  const files = [...nestedFiles, ...rootFiles];
  const violations = [];

  for (const file of files) {
    const source = await readFile(file, "utf8");
    const contents = source.toLocaleLowerCase("en");
    prohibitedTerms.forEach((term, index) => {
      if (contents.includes(term)) violations.push(`${file} (prohibited identity token ${index + 1})`);
    });
    const phoneLikeValues = source.match(/\b[6-9]\d(?:[ -]?\d){8}\d\b/g) ?? [];
    for (const value of phoneLikeValues) {
      const digits = value.replace(/\D/g, "");
      if (!approvedSyntheticPhoneDigits.has(digits)) {
        violations.push(`${file} (unapproved phone-like value)`);
      }
    }
    const realEpicLikeValues = source.match(/\b[A-Z]{3}\d{7}\b/gi) ?? [];
    if (realEpicLikeValues.length) violations.push(`${file} (real EPIC-like identifier)`);
  }

  for (const [fixtureName, approvedHash] of approvedFixtureHashes) {
    const fixturePath = path.join("public", "demo", fixtureName);
    const fixture = await readFile(fixturePath);
    const fixtureHash = createHash("sha256").update(fixture).digest("hex");
    if (fixtureHash !== approvedHash) {
      violations.push(`${fixturePath} (not a privacy-reviewed synthetic fixture)`);
    }
  }

  if (violations.length) {
    throw new Error(`Privacy verification failed:\n${violations.join("\n")}`);
  }
  console.log(`Privacy verification passed: ${files.length} text files and ${approvedFixtureHashes.size} approved synthetic fixtures.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
