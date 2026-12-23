import assert from "node:assert/strict";
import { test } from "node:test";

import { cleanPhone, hasAreaCode } from "@/lib/phone";

test("phone numbers as people write them are accepted", () => {
  for (const v of ["571-555-0123", "+1 (571) 555-0123", "571/555-0123", "571-555-0123 ext. 12", "571-555-0123 x12", "571-555-0123 cell", "+44 20 7946 0958"]) assert.ok(hasAreaCode(v), v);
  for (const v of ["555-0123", "555-0123 ext. 123", ""]) assert.equal(hasAreaCode(v), false, v);
  assert.equal(cleanPhone(" \u202a(571)\u00a0555\u20110123\u202c "), "(571) 555-0123");
});
