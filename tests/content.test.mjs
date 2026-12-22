// Content that must not change by accident.
//
// Privacy pages: each one is pinned by SHA-256. The source is the file in public/, which the
// build copies into dist/ unchanged. Changing a privacy page fails this test until the pin is
// updated, which is the moment to ask: has the independent privacy review been done and
// recorded in the pull request? (AGENTS.md, "Privacy pages".) The built copy must be the same
// bytes, so nothing in the build can alter a policy on its way to the site.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { dist, readPublicFiles, root } from "../ops/public-files.mjs";

const sha256 = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");
const publicFiles = readPublicFiles().files;

// page (its path inside public/ and dist/) -> SHA-256 of its bytes. Update a pin only together
// with the reviewed change. Last changed 2026-12-22 (SQUISH-104): the Squishy Bop and Giggle Bomb policies gain a
// written data retention policy (16 CFR 312.10), Google Play's age-range check, and the exact identifiers and internal
// operations of the ad software; Squishy Bop also says when ad breaks show, after the independent review. Before that,
// 2026-11-27 (MERGE-080): Plush Hour's terms of use added (the game's Settings
// links them), and the Plush Hour policy describes Android's backup and the optional reminders, after the independent
// review. Before that, 2026-11-20 (SQUISH-070): the Squishy Bop policy gains a section for
// players in the EEA, the UK and Switzerland (limited ads, legal bases, rights, transfers, representatives) and a
// short section for kids, after the independent review. Before that, 2026-11-20 (SQUISH-068): the Squishy Bop policy describes
// the game's new Rate and Share buttons (Share behind the grown-up check; Rate and Share in Settings, the one-time rating card), after the independent review. Before that, 2026-11-18
// (PAWS-045): the website's own privacy policy and terms of use added; every policy page also
// declares the site icon (outside <main>, so the game policy words did not change).
const PRIVACY_PAGES = {
  "squishy-bop/privacy/index.html": "ff654e556ef09f53af3f1ba50d9266fd9066dfe6edf07b54ce445f95a4f6d464",
  "plush-hour/privacy/index.html": "c7b9db5e1d0f1749ffad1304ed1842810fb3ec053de1d8474e3cac1eb888086e",
  "plush-hour/terms/index.html": "e5864080750a394ee78150f62ff909776782f58507d535f588d8f483a6848fcb",
  "giggle-bomb/privacy/index.html": "0cb5e0a76c0763d2201c9018a9f8a98899ce64a80a78723998ea4c15961ee85c",
  "privacy/index.html": "d29cd709c95137e14135a592e641cb527c9540c94505e7f09e89a7ca3bc09536",
  "terms/index.html": "f59f115c2c288f88c8de0f2fbac47de21a063f259394e8c2d1f043625a3e53f4",
};

for (const [file, pin] of Object.entries(PRIVACY_PAGES)) {
  test(`privacy page public/${file} is unchanged since its last review`, () => {
    assert.equal(sha256(path.join(root, "public", file)), pin,
      `public/${file} changed. Privacy text needs the independent privacy review before it merges (AGENTS.md). ` +
      "When that is done and recorded in the pull request, update the pin in tests/content.test.mjs.");
  });

  test(`privacy page dist/${file} is the same bytes as its source`, () => {
    assert.equal(sha256(path.join(dist, file)), pin, `the build changed ${file} on its way to dist/ (run npm run build first)`);
  });
}

// The policy itself: SHA-256 of the page's <main> element, the words a reader agrees to. A change to
// the site links or styling around a policy moves the page pin above but not this one; a change
// to these needs the privacy review of the words themselves.
const POLICY_WORDS = {
  "squishy-bop/privacy/index.html": "d1a810d37131ebcb984dfd394fabcb39b617501e79f507441dc381229ed45251",
  "plush-hour/privacy/index.html": "df7d19972d813b636e057ec776563e33f177c95282ab1781b2a5df0cee5c8c3e",
  "plush-hour/terms/index.html": "3df1dadb03f73ed839a0cb0e790dbfa919f7b57d10c1c53f5a0db319d6c63fd5",
  "giggle-bomb/privacy/index.html": "e914a3db233edfcc53a79259ca080c650bf9ec26deadf4e9d75d5a3fe5289b42",
  "privacy/index.html": "a62f427fd71f1a8df6fca1d389cf04a6a0c328b71b32fb4f1165def101763ea9",
  "terms/index.html": "abb9eee06e8d4c7083d5386f9ca438d8d049d08c99bf23ae084b3c691fc4b69c",
};

for (const [file, pin] of Object.entries(POLICY_WORDS)) {
  test(`the policy words in public/${file} are unchanged since their last review`, () => {
    const main = readFileSync(path.join(root, "public", file), "utf8").match(/<main>[\s\S]*<\/main>/);
    assert.ok(main, `public/${file} has no <main> element`);
    assert.equal(createHash("sha256").update(main[0]).digest("hex"), pin,
      `the words of public/${file} changed. That needs the independent privacy review of the policy itself (AGENTS.md).`);
  });
}

test("every public privacy or policy page is pinned", () => {
  const policyPages = publicFiles.filter((f) => f.endsWith(".html") && /privacy|terms|policy|data-deletion/i.test(f));
  assert.ok(policyPages.length > 0);
  for (const f of policyPages) assert.ok(f in PRIVACY_PAGES, `${f} looks like a policy page: pin it in tests/content.test.mjs`);
  for (const f of Object.keys(PRIVACY_PAGES)) assert.ok(publicFiles.includes(f), `${f} is pinned but not a public file`);
  assert.deepEqual(Object.keys(POLICY_WORDS).sort(), Object.keys(PRIVACY_PAGES).sort(), "every pinned page has its words pinned too");
});
