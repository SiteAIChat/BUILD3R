import test from "node:test";
import assert from "node:assert/strict";
import { formAttribution } from "../src/lib/form-attribution.ts";

test("retains only campaign tags across pages and replaces them on a new campaign", () => {
  let stored;
  globalThis.window = { sessionStorage: {
    getItem: () => stored,
    setItem: (_, value) => { stored = value; },
  }};
  try {
    const site = "https://example.com/";
    assert.equal(formAttribution(site), undefined);
    formAttribution(site + "?utm_source=ads&utm_campaign=spring+sale&email=private&utm_other=private");
    assert.ok(!stored.includes("private"));
    assert.deepEqual(formAttribution(site + "result"), { source: "ads", campaign: "spring sale" });
    formAttribution(site + "?utm_medium=email");
    assert.deepEqual(formAttribution(site), { medium: "email" });
  } finally {
    delete globalThis.window;
  }
});

test("uses current tags even when storage is unavailable", () => {
  assert.deepEqual(formAttribution("https://example.com/?utm_term=one&utm_content=two"), {
    term: "one", content: "two",
  });
});
