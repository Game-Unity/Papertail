import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { isSettingsSectionVisible, upstreamServices } from "../web/src/lib/feature-flags.ts";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("launch UI: upstream service defaults are hidden independently", () => {
  assert.deepEqual(upstreamServices, {
    market: false,
    account: false,
    sync: false,
    privacy: false,
  });
  assert.equal(isSettingsSectionVisible("account"), false);
  assert.equal(isSettingsSectionVisible("sync"), false);
  assert.equal(isSettingsSectionVisible("privacy"), false);
  assert.equal(isSettingsSectionVisible("ai"), true);
});

test("launch UI: navigation, settings and onboarding use the shared flags", () => {
  const app = read("web/src/App.tsx");
  const more = read("web/src/pages/more.tsx");
  const settings = read("web/src/pages/settings.tsx");
  const settingsNav = read("web/src/components/settings-navigation.ts");
  const onboarding = read("web/src/components/onboarding.tsx");

  assert.match(app, /item\.to !== "\/market" \|\| upstreamServices\.market/);
  assert.match(app, /path === "\/market" && upstreamServices\.market/);
  assert.match(app, /path === "\/market" && !upstreamServices\.market/);
  assert.match(more, /upstreamServices\.market \? \[\{/);
  assert.match(settings, /upstreamServices\.account && <AccountSection/);
  assert.match(settings, /upstreamServices\.sync && <SyncSection/);
  assert.match(settings, /upstreamServices\.privacy && <PrivacySection/);
  assert.match(settingsNav, /filter\(\(section\) => isSettingsSectionVisible\(section\.id\)\)/);
  assert.match(onboarding, /go\(upstreamServices\.sync \? "sync" : "done"\)/);
  assert.match(onboarding, /upstreamServices\.market && <Option[^]+Browse the Market/);
  assert.match(onboarding, /upstreamServices\.privacy && \(/);
});
