import { test } from "node:test";
import assert from "node:assert/strict";
import { binaYap, istatistik, boyAt } from "../js/data.js";

test("yeni repo ışıl ışıl, eski repo karanlık", () => {
  const simdi = Date.parse("2026-12-14");
  assert.equal(binaYap({ pushed_at: "2026-12-01" }, simdi).isik, 0.9);
  assert.equal(binaYap({ pushed_at: "2024-01-01" }, simdi).isik, 0.1);
});

test("boş şehir köydür", () => {
  assert.equal(istatistik([]).unvan, "Köy");
});

test("bina commit geçmişiyle büyür", () => {
  const b = { boy: 100, olusum: 10, son: 30, commitler: [10, 20, 30, 30] };
  assert.equal(boyAt(b, 5), 0);
  assert.ok(boyAt(b, 20) < boyAt(b, 30));
  assert.equal(boyAt(b, 30), 100);
});