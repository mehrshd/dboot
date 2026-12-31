import { createHash, verify } from "node:crypto";
import {
  lstat,
  readFile,
  realpath,
} from "node:fs/promises";
import { execFileSync } from "node:child_process";
import {
  resolve,
  relative,
  isAbsolute,
  sep,
} from "node:path";

const root = await realpath(process.cwd());

const manifestPath = resolve(root, "dboot.guard.json");
const signaturePath = resolve(root, "dboot.guard.sig");
const publicKeyPath = resolve(root, "guard/public.pem");

function fail(message) {
  console.error(`[DBoot Guard] ${message}`);
  process.exit(1);
}

function isInsideRoot(path) {
  const result = relative(root, path);

  return (
    result === "" ||
    (!result.startsWith(`..${sep}`) &&
      result !== ".." &&
      !isAbsolute(result))
  );
}

try {
  const [manifestBytes, signatureText, publicKey] = await Promise.all([
    readFile(manifestPath),
    readFile(signaturePath, "utf8"),
    readFile(publicKeyPath, "utf8"),
  ]);

  const signature = Buffer.from(signatureText.trim(), "base64");

  if (!verify(null, manifestBytes, publicKey, signature)) {
    fail("Manifest signature is invalid.");
  }

  const manifest = JSON.parse(manifestBytes.toString("utf8"));

  if (
    manifest.version !== 1 ||
    manifest.algorithm !== "Ed25519" ||
    !Array.isArray(manifest.files)
  ) {
    fail("Invalid manifest format.");
  }

  const manifestPaths = manifest.files.map((entry) => entry.path);

  if (new Set(manifestPaths).size !== manifestPaths.length) {
    fail("Manifest contains duplicate file entries.");
  }

  const actualFiles = execFileSync(
    "git",
    [
      "ls-files",
      "--cached",
      "--others",
      "--exclude-standard",
      "--",
      "specification",
      "packages/core",
    ],
    { cwd: root, encoding: "utf8" },
  )
    .split("\n")
    .filter(Boolean)
    .sort();

  const expectedFiles = [...manifestPaths].sort();

  if (
    actualFiles.length !== expectedFiles.length ||
    actualFiles.some((path, index) => path !== expectedFiles[index])
  ) {
    const expected = new Set(expectedFiles);
    const actual = new Set(actualFiles);

    const added = actualFiles.filter((path) => !expected.has(path));
    const removed = expectedFiles.filter((path) => !actual.has(path));

    if (added.length) {
      fail(`Unregistered protected files: ${added.join(", ")}`);
    }

    if (removed.length) {
      fail(`Missing protected files: ${removed.join(", ")}`);
    }

    fail("Protected file set does not match the manifest.");
  }

  for (const entry of manifest.files) {
    if (
      typeof entry.path !== "string" ||
      typeof entry.sha256 !== "string" ||
      !/^[a-f0-9]{64}$/.test(entry.sha256) ||
      isAbsolute(entry.path) ||
      entry.path.split(/[\\/]/).includes("..")
    ) {
      fail("Invalid protected file entry.");
    }

    const filePath = resolve(root, entry.path);

    if (!isInsideRoot(filePath)) {
      fail(`Path escapes repository: ${entry.path}`);
    }

    const fileInfo = await lstat(filePath);

    if (fileInfo.isSymbolicLink() || !fileInfo.isFile()) {
      fail(`Protected path must be a regular file: ${entry.path}`);
    }

    const resolvedPath = await realpath(filePath);

    if (!isInsideRoot(resolvedPath)) {
      fail(`Protected file resolves outside repository: ${entry.path}`);
    }

    const content = await readFile(resolvedPath);
    const actualHash = createHash("sha256")
      .update(content)
      .digest("hex");

    if (actualHash !== entry.sha256) {
      fail(`Protected file changed: ${entry.path}`);
    }
  }

  console.log(
    `[DBoot Guard] Verified ${manifest.files.length} protected files and file set integrity.`,
  );
} catch (error) {
  fail(error.message);
}
