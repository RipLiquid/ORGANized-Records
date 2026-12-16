import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { DemoRecords, compareNext, compareSearches, missingId, readFile, startTrace } from "../dist/records.mjs";

test("append and restart preserve the byte order and the new patient", () => {
  const demo = new DemoRecords();
  const original = demo.file;
  const added = demo.add("0000001012");
  assert.equal(added.name, "Nora Bennett");
  assert.equal(demo.file, original + "\n0000001012|Nora Bennett|34|4165550112");
  assert.equal(demo.add(added.id), null);
  demo.restart();
  assert.deepEqual(demo.patients.at(-1), added);
});

test("the full demo roster fits in the simulated file even with all preset notes", () => {
  const demo = new DemoRecords();
  assert.deepEqual(demo.patients.map(({ name }) => name), [
    "Shayan Saeed", "Faizan Syed", "Jerry Yan", "Bhuvan Gajula", "Carl Palad",
    "Philip Habib", "Maria Alampay", "Clarenz Ferrer", "Ansh Jindal", "Tarkan Zarrouk",
  ]);
  assert.equal(demo.available.length, 3);
  for (const { id } of demo.available) demo.add(id);
  for (const { id } of demo.patients) {
    demo.addNote(id, 0);
    demo.addNote(id, 1);
  }
  assert.deepEqual(readFile(demo.file), demo.patients);
});

test("an older file drops the retired sample and retains other records and notes", () => {
  const demo = new DemoRecords();
  demo.add("0000001012");
  demo.addNote("0000001012", 0);
  const remainingRows = demo.file.split("\n").slice(-2);
  const savedFile = [...remainingRows, "0000001010|Retired sample|99|0000000000"].join("\n");
  const restored = new DemoRecords(savedFile);
  assert.equal(restored.file, remainingRows.join("\n"));
  assert.equal(restored.patients.at(-1).notes.length, 1);
  assert.equal(restored.add("0000001010"), null);
});

test("linear trace stops at the first match or at the end of the list", () => {
  const { patients } = new DemoRecords();
  const head = startTrace(patients, patients[0].id);
  compareNext(head);
  assert.deepEqual(head.checked, [patients[0].id]);
  assert.equal(head.match, patients[0]);
  assert.equal(head.done, true);

  const last = startTrace(patients, patients.at(-1).id);
  compareNext(last);
  assert.equal(last.done, false);
  while (!last.done) compareNext(last);
  assert.equal(last.match, patients.at(-1));
  assert.equal(last.checked.length, patients.length);

  const missing = startTrace(patients, missingId);
  while (!missing.done) compareNext(missing);
  assert.equal(missing.match, null);
  assert.deepEqual(missing.checked, patients.map(({ id }) => id));
  assert.equal(startTrace([], missingId).done, true);
});

test("Search Lab compares the actual paths for early, middle, late, and missing IDs", () => {
  assert.deepEqual(compareSearches(1, 2), { linearCount: 1, binaryChecks: [1] });
  assert.deepEqual(compareSearches(8, 1), { linearCount: 1, binaryChecks: [4, 2, 1] });
  assert.deepEqual(compareSearches(8, 4), { linearCount: 4, binaryChecks: [4] });
  assert.deepEqual(compareSearches(8, 8), { linearCount: 8, binaryChecks: [4, 6, 7, 8] });
  assert.deepEqual(compareSearches(8, 9), { linearCount: 8, binaryChecks: [4, 6, 7, 8] });
  const large = compareSearches(1000, 1001);
  assert.equal(large.linearCount, 1000);
  assert.equal(large.binaryChecks.length, 10);
  assert.equal(large.binaryChecks.at(-1), 1000);
});

test("a sequence of deletes undoes in reverse order and restores each index", () => {
  const demo = new DemoRecords();
  const original = demo.file;
  const startingCount = demo.patients.length;
  demo.delete("0000001002");
  demo.delete("0000001001");
  assert.equal(demo.available.some(({ id }) => id === "0000001001"), false);
  assert.equal(demo.undo().name, "Shayan Saeed");
  assert.equal(demo.undo().name, "Faizan Syed");
  assert.equal(demo.file, original);
  assert.equal(demo.undo(), null);
  demo.delete("0000001003");
  demo.restart();
  assert.equal(demo.deleted.length, 0);
  assert.equal(demo.patients.length, startingCount - 1);
  demo.reset();
  assert.equal(demo.file, original);
});

test("an empty file remains empty after restart", () => {
  const demo = new DemoRecords();
  for (const { id } of [...demo.patients]) demo.delete(id);
  demo.restart();
  assert.equal(demo.file, "");
  assert.deepEqual(demo.patients, []);
});

test("a saved note round trips as its date and encoded preset text", () => {
  const demo = new DemoRecords();
  assert.equal(demo.addNote("0000001001", 0).notes.length, 1);
  assert.equal(demo.addNote("0000001001", 0), null);
  assert.equal(demo.addNote("0000001001", 5), null);
  assert.match(demo.file, /2025-06-10,Um91dGluZSBjaGVja3Vw/);
  demo.restart();
  assert.deepEqual(demo.patients[0].notes, [{ date: "2025-06-10", text: "Routine checkup" }]);
});

test("invalid stored data falls back to the bundled fictional records", () => {
  const demo = new DemoRecords();
  const first = demo.file.split("\n")[0];
  for (const input of [
    undefined,
    JSON.stringify({ patients: [] }),
    "x".repeat(2049),
    first.replace("Shayan Saeed", "Unrecognized Name"),
    `${first}\n${first}`,
    `${first}|2025-12-12,invalid`,
    `${first}|2025-06-10,Um91dGluZSBjaGVja3Vw|2025-06-10,Um91dGluZSBjaGVja3Vw`,
  ]) {
    assert.equal(readFile(input), null);
    assert.equal(new DemoRecords(input).file, demo.file);
  }
});

test("static assets enforce a restrictive CSP and keep site execution self-contained", () => {
  const readAsset = (name) => readFileSync(new URL(`../dist/${name}`, import.meta.url), "utf8");
  const html = readAsset("index.html");
  const script = readAsset("app.mjs") + readAsset("records.mjs");
  const css = readAsset("styles.css");
  assert.deepEqual(readdirSync(new URL("../dist/", import.meta.url)).sort(),
    ["app.mjs", "fonts", "index.html", "records.mjs", "styles.css"]);
  for (const directive of ["default-src 'none'", "script-src 'self'", "style-src 'self'",
    "base-uri 'none'", "object-src 'none'", "form-action 'none'", "connect-src 'none'"]) {
    assert.ok(html.includes(directive), directive);
  }
  assert.doesNotMatch(html, /\bon[a-z]+\s*=|<\s*(iframe|form|object|embed)\b/iu);
  const inputs = [...html.matchAll(/<input\b[^>]*>/giu)].map(([tag]) => tag);
  assert.match(inputs[0], /\bid="lab-size" type="range" min="1" max="1000"/u);
  assert.deepEqual(inputs.slice(1), ["linear", "binary", "tie"].map((value) =>
    `<input type="radio" name="lab-prediction" value="${value}">`));
  assert.match(html, /<script type="module" src="\.\/app\.mjs(?:\?v=[a-z0-9-]+)?"><\/script>/u);
  assert.doesNotMatch(script, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\s*\(|new Function|\bfetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|document\.cookie/u);
  assert.doesNotMatch(css, /@import|url\(["']?https?:/iu);
  const links = [...html.matchAll(/href="(https:\/\/[^"]+)"/gu)].map((match) => new URL(match[1]));
  const curriculumLinks = links.filter((url) => url.hostname === "www.edu.gov.on.ca");
  assert.ok(curriculumLinks.length > 0);
  assert.ok(curriculumLinks.every((url) => url.hash === "#page=57"));
  assert.ok(links.every((url) => ["www.edu.gov.on.ca", "github.com"].includes(url.hostname)));
});
