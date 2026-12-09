const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  module._compile(output.outputText, filename);
};

test("Pixel and Laravel receive the same event ID without exposing a token", () => {
  const previous = {
    pixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID,
    apiUrl: process.env.NEXT_PUBLIC_API_URL,
    window: globalThis.window,
    document: globalThis.document,
    fetch: globalThis.fetch,
  };
  process.env.NEXT_PUBLIC_META_PIXEL_ID = "123456789";
  process.env.NEXT_PUBLIC_API_URL = "http://localhost:8000/api";
  const scripts = [];
  const requests = [];
  globalThis.window = {
    crypto: { randomUUID: () => "event-123" },
    location: { href: "http://localhost:3000/en/products/bag" },
  };
  globalThis.document = {
    cookie: "_fbp=fb.1.123.456; _fbc=fb.1.123.click",
    createElement: () => ({}),
    head: { appendChild: (script) => scripts.push(script) },
  };
  globalThis.fetch = async (url, options) => {
    requests.push({ url, options });
    return Response.json({ events_received: 1 });
  };

  try {
    const { trackMetaEvent } = require("../src/lib/metaPixel.ts");
    trackMetaEvent("ViewContent", { value: 100, currency: "EGP", content_ids: ["7"] });
    assert.equal(scripts.length, 1);
    assert.equal(scripts[0].src, "https://connect.facebook.net/en_US/fbevents.js");
    assert.deepEqual(globalThis.window.fbq.queue[0], ["init", "123456789"]);
    assert.deepEqual(globalThis.window.fbq.queue[1], [
      "track", "ViewContent", { value: 100, currency: "EGP", content_ids: ["7"] }, { eventID: "event-123" },
    ]);
    assert.equal(requests[0].url, "http://localhost:8000/api/meta/events");
    const laravelBody = JSON.parse(requests[0].options.body);
    assert.equal(laravelBody.eventId, "event-123");
    assert.equal(laravelBody.eventName, "ViewContent");
    assert.equal(laravelBody.fbp, "fb.1.123.456");
    assert.equal(laravelBody.fbc, "fb.1.123.click");
    assert.equal(JSON.stringify(laravelBody).includes("access_token"), false);

    // A second event reuses the initialized Pixel and still gets its own matching ID.
    globalThis.window.crypto = undefined;
    trackMetaEvent("PageView");
    assert.equal(scripts.length, 1);
    const fallbackId = JSON.parse(requests[1].options.body).eventId;
    assert.match(fallbackId, /^[a-z0-9_]+$/);
    assert.equal(globalThis.window.fbq.queue[2][3].eventID, fallbackId);
  } finally {
    if (previous.pixelId === undefined) delete process.env.NEXT_PUBLIC_META_PIXEL_ID;
    else process.env.NEXT_PUBLIC_META_PIXEL_ID = previous.pixelId;
    if (previous.apiUrl === undefined) delete process.env.NEXT_PUBLIC_API_URL;
    else process.env.NEXT_PUBLIC_API_URL = previous.apiUrl;
    globalThis.window = previous.window;
    globalThis.document = previous.document;
    globalThis.fetch = previous.fetch;
  }
});

test("all storefront events share their Pixel and Laravel event IDs", () => {
  const previous = {
    pixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID,
    window: globalThis.window,
    document: globalThis.document,
    fetch: globalThis.fetch,
  };
  process.env.NEXT_PUBLIC_META_PIXEL_ID = "123456789";
  const requests = [];
  globalThis.window = {
    crypto: { randomUUID: () => `event-${requests.length + 1}` },
    location: { href: "http://localhost:3000/en/checkout" },
  };
  globalThis.document = {
    cookie: "",
    createElement: () => ({}),
    head: { appendChild: () => {} },
  };
  globalThis.fetch = async (_url, options) => {
    requests.push(JSON.parse(options.body));
    return Response.json({ events_received: 1 });
  };

  try {
    delete require.cache[require.resolve("../src/lib/metaPixel.ts")];
    const { trackMetaEvent } = require("../src/lib/metaPixel.ts");
    for (const name of ["PageView", "ViewContent", "AddToCart", "InitiateCheckout", "Purchase"]) {
      trackMetaEvent(name, { currency: "EGP" });
    }
    const pixelEvents = globalThis.window.fbq.queue.slice(1);
    assert.equal(requests.length, 5);
    for (let index = 0; index < requests.length; index += 1) {
      assert.equal(pixelEvents[index][1], requests[index].eventName);
      assert.equal(pixelEvents[index][3].eventID, requests[index].eventId);
    }
  } finally {
    if (previous.pixelId === undefined) delete process.env.NEXT_PUBLIC_META_PIXEL_ID;
    else process.env.NEXT_PUBLIC_META_PIXEL_ID = previous.pixelId;
    globalThis.window = previous.window;
    globalThis.document = previous.document;
    globalThis.fetch = previous.fetch;
  }
});

test("a pending purchase can be claimed once across browser tabs", () => {
  const previous = { localStorage: globalThis.localStorage, sessionStorage: globalThis.sessionStorage };
  const store = new Map();
  globalThis.localStorage = {
    setItem: (key, value) => store.set(key, value),
    getItem: (key) => store.get(key) ?? null,
    removeItem: (key) => store.delete(key),
  };
  globalThis.sessionStorage = { getItem: () => null };

  try {
    const { markPendingMetaPurchase, claimPendingMetaPurchase } = require("../src/lib/metaPurchase.ts");
    markPendingMetaPurchase("LTA-ORDER1");
    markPendingMetaPurchase("LTA-ORDER2");
    assert.equal(claimPendingMetaPurchase("LTA-ORDER1"), true);
    assert.equal(claimPendingMetaPurchase("LTA-ORDER1"), false);
    assert.equal(claimPendingMetaPurchase("LTA-ORDER2"), true);
  } finally {
    globalThis.localStorage = previous.localStorage;
    globalThis.sessionStorage = previous.sessionStorage;
  }
});
