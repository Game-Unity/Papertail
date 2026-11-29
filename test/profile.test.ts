import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { run } from "../src/cli/run.ts";
import { claimPapertailProfile, profileEnvironment, ProfileConfigurationError, resolvePapertailProfile } from "../src/core/profile.ts";

function fixture() {
  const dir = mkdtempSync(join(tmpdir(), "papertail-profile-"));
  const root = join(dir, "app");
  mkdirSync(root);
  return { dir, root };
}

test("Papertail profiles resolve distinct homes and backend ports", () => {
  const { dir, root } = fixture();
  try {
    const dev = resolvePapertailProfile("dev", {}, root);
    const stable = resolvePapertailProfile("stable", {}, root);
    assert.equal(dev.home, join(homedir(), ".papertail-dev"));
    assert.equal(dev.dbPath, join(dev.home, "papertail.db"));
    assert.equal(dev.port, 4612);
    assert.equal(stable.home, join(homedir(), ".papertail"));
    assert.equal(stable.dbPath, join(stable.home, "papertail.db"));
    assert.equal(stable.port, 4613);
    assert.notEqual(dev.dbPath, stable.dbPath);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("profile overrides stay inside their isolated home", () => {
  const { dir, root } = fixture();
  try {
    const home = join(dir, "data");
    const configured = resolvePapertailProfile("dev", {
      PAPERTAIL_HOME: home,
      PAPERTAIL_DB: join(home, "custom.db"),
      PAPERTAIL_PORT: "4712",
    }, root);
    assert.equal(configured.home, home);
    assert.equal(configured.dbPath, join(home, "custom.db"));
    assert.equal(configured.port, 4712);
    assert.equal(profileEnvironment("stable", {}, root).PAPERTAIL_HOME, join(homedir(), ".papertail"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("profiles reject Etude Original, cross-profile, repository, and escaping database paths", () => {
  const { dir, root } = fixture();
  try {
    const originalHome = join(homedir(), ".etude");
    const stableHome = join(homedir(), ".papertail");
    assert.throws(() => resolvePapertailProfile("dev", { PAPERTAIL_HOME: originalHome }, root), ProfileConfigurationError);
    assert.throws(() => resolvePapertailProfile("dev", { PAPERTAIL_HOME: stableHome }, root), ProfileConfigurationError);
    assert.throws(() => resolvePapertailProfile("stable", { PAPERTAIL_HOME: root }, root), ProfileConfigurationError);
    assert.throws(
      () => resolvePapertailProfile("dev", { PAPERTAIL_HOME: join(dir, "data"), PAPERTAIL_DB: join(dir, "elsewhere.db") }, root),
      ProfileConfigurationError,
    );
    assert.throws(() => resolvePapertailProfile("stable", { PAPERTAIL_PORT: "0" }, root), ProfileConfigurationError);
    assert.throws(() => resolvePapertailProfile("stable", { PAPERTAIL_PORT: "4612" }, root), ProfileConfigurationError);
    assert.throws(() => resolvePapertailProfile("dev", { PAPERTAIL_PORT: "4610" }, root), ProfileConfigurationError);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a data directory stays assigned to the profile that first claimed it", () => {
  const { dir, root } = fixture();
  try {
    const home = join(dir, "claimed");
    claimPapertailProfile("dev", home);
    assert.equal(resolvePapertailProfile("dev", { PAPERTAIL_HOME: home }, root).home, home);
    assert.throws(() => resolvePapertailProfile("stable", { PAPERTAIL_HOME: home }, root), ProfileConfigurationError);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the CLI rejects profile data inside the checkout before opening a database", async () => {
  let stderr = "";
  const code = await run(["db", "path"], {
    stdout: () => {},
    stderr: (s) => (stderr += s),
    stdin: () => "",
    isTTY: false,
    env: { PAPERTAIL_PROFILE: "stable", PAPERTAIL_HOME: process.cwd() },
  });
  assert.equal(code, 4);
  assert.match(stderr, /outside the repository or installation directory/);
});
