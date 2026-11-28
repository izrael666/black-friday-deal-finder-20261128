// Bargain Beacon — the hand-in program (Node 22, standard library only).
//
// It copies this repository's app/ and screenshots/ into the output
// directory and writes /output/dossier.json with the vendored make.fun
// library, exactly the summary the judge reads. It writes the same bytes
// on every run: the copy is a plain file walk in sorted order, and the
// dossier is built from the copied files alone, so nothing about the run
// (time, temp paths, environment) leaks into the output.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's own caps, kept here so a too-big site fails loudly at build
// time instead of silently at grading time.
const DOSSIER_OPTIONS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

// Copy a directory tree file by file, in sorted order, refusing anything
// that is not a plain file or directory. Returns the files copied.
function copyTree(srcDir, dstDir) {
  const copied = [];
  const entries = readdirSync(srcDir).sort();
  for (const name of entries) {
    const src = join(srcDir, name);
    const dst = join(dstDir, name);
    const st = lstatSync(src);
    if (st.isSymbolicLink()) {
      throw new Error(`refusing to copy symbolic link: ${src}`);
    }
    if (st.isDirectory()) {
      mkdirSync(dst, { recursive: true });
      copied.push(...copyTree(src, dst));
    } else if (st.isFile()) {
      mkdirSync(dstDir, { recursive: true });
      copyFileSync(src, dst);
      copied.push(dst);
    } else {
      throw new Error(`refusing to copy special file: ${src}`);
    }
  }
  return copied;
}

function totalBytes(files) {
  return files.reduce((sum, f) => sum + statSync(f).size, 0);
}

function main() {
  const appSrc = join(repoRoot, "app");
  const shotsSrc = join(repoRoot, "screenshots");
  if (!existsSync(join(appSrc, "index.html"))) {
    throw new Error("app/index.html is missing: the site has no entry page");
  }
  if (!existsSync(join(repoRoot, "vendor", "makefun-frontend.ts"))) {
    throw new Error("vendor/makefun-frontend.ts is missing: the dossier library is gone");
  }

  mkdirSync(outDir, { recursive: true });
  rmSync(join(outDir, "app"), { recursive: true, force: true });
  rmSync(join(outDir, "screenshots"), { recursive: true, force: true });

  const appFiles = copyTree(appSrc, join(outDir, "app"));
  const shotFiles = existsSync(shotsSrc) ? copyTree(shotsSrc, join(outDir, "screenshots")) : [];
  if (shotFiles.length < 3 || shotFiles.length > 4) {
    throw new Error(`screenshots/ must hold 3 or 4 images, found ${shotFiles.length}`);
  }

  // Build the dossier twice from the same output directory, before writing
  // anything, and require identical bytes: a dossier that changes between
  // two builds of the same files would fail the grader's two runs too.
  const dossier = buildDossier(outDir, DOSSIER_OPTIONS);
  const dossierAgain = buildDossier(outDir, DOSSIER_OPTIONS);
  // buildDossier returns bytes (a Buffer), not a string: compare the two
  // builds with Buffer.equals, not with ===, which would compare identity.
  const dossierBuf = Buffer.from(dossier);
  const dossierAgainBuf = Buffer.from(dossierAgain);
  if (!dossierBuf.equals(dossierAgainBuf)) {
    throw new Error("dossier.json is not reproducible within one run: the library wrote different bytes twice");
  }
  const dossierPath = join(outDir, "dossier.json");
  writeFileSync(dossierPath, dossierBuf);

  // Verify the hand-in before reporting success, so a bad build never
  // looks like a good one:
  // 1. the file on disk must be exactly what the library wrote;
  // 2. it must parse as JSON and name the site's entry page;
  // 3. the repository must not carry a freshness.json (the submit step
  //    refuses one) and the output must hold 3 or 4 screenshots.
  const written = readFileSync(dossierPath);
  if (!written.equals(dossierBuf)) {
    throw new Error("dossier.json on disk differs from what the library wrote");
  }
  const parsed = JSON.parse(written.toString("utf8"));
  const dossierText = typeof parsed === "string" ? parsed : JSON.stringify(parsed);
  if (!dossierText.includes("app/index.html")) {
    throw new Error("dossier.json does not name app/index.html");
  }
  if (existsSync(join(repoRoot, "freshness.json"))) {
    throw new Error("freshness.json is present in the repository: remove it before submitting");
  }
  const outShots = readdirSync(join(outDir, "screenshots")).filter((n) => !n.startsWith("."));
  if (outShots.length < 3 || outShots.length > 4) {
    throw new Error(`output screenshots/ must hold 3 or 4 images, found ${outShots.length}`);
  }

  const sha = createHash("sha256").update(dossierBuf).digest("hex");
  console.log(`Bargain Beacon hand-in complete.`);
  console.log(`  app: ${appFiles.length} files, ${totalBytes(appFiles)} bytes`);
  console.log(`  screenshots: ${shotFiles.length} files, ${totalBytes(shotFiles)} bytes`);
  console.log(`  dossier.json: ${dossierBuf.length} bytes, sha256 ${sha}`);
  console.log(`  verified: dossier reproduces byte for byte and names app/index.html`);
}

main();
