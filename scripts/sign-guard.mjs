import {
  createHash,
  createPublicKey,
  sign,
} from "node:crypto";
import {
  readFile,
  writeFile,
} from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { resolve } from "node:path";

const root = process.cwd();
const keyDirectory = resolve(homedir(), ".config/dboot");
const privateKeyPath = resolve(keyDirectory, "guard-private.pem");
const publicKeyPath = resolve(root, "guard/public.pem");

const privateKey = await readFile(privateKeyPath, "utf8");
const publicKey = await readFile(publicKeyPath, "utf8");

const derivedPublicKey = createPublicKey(privateKey).export({
  type: "spki",
  format: "pem",
});

if (derivedPublicKey.trim() !== publicKey.trim()) {
  throw new Error("Signing key does not match the repository public key.");
}

const protectedFiles = execFileSync(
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

if (protectedFiles.length === 0) {
  throw new Error("No protected files found.");
}

const files = [];

for (const path of protectedFiles) {
  const content = await readFile(resolve(root, path));

  files.push({
    path,
    sha256: createHash("sha256").update(content).digest("hex"),
  });
}

const manifest = {
  version: 1,
  algorithm: "Ed25519",
  files,
};

const manifestBytes = Buffer.from(
  `${JSON.stringify(manifest, null, 2)}\n`,
);

const signature = sign(null, manifestBytes, privateKey);

await writeFile(resolve(root, "dboot.guard.json"), manifestBytes);
await writeFile(
  resolve(root, "dboot.guard.sig"),
  `${signature.toString("base64")}\n`,
);

console.log(`Signed ${files.length} protected files.`);
