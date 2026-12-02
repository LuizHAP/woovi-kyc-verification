import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const ORIGIN = "https://kyc.test";
const source = readFileSync(resolve(process.cwd(), "public/sw.js"), "utf8");

type FakeRequest = { url: string; method: string; mode: string };
type Handler = (event: Record<string, unknown>) => void;

function keyOf(request: FakeRequest | string) {
  return typeof request === "string" ? new URL(request, ORIGIN).href : request.url;
}

function createCaches(seed: Record<string, Record<string, string>> = {}) {
  const stores = new Map<string, Map<string, Response>>();
  const open = async (name: string) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const store = stores.get(name)!;
    return {
      match: async (request: FakeRequest | string) => store.get(keyOf(request))?.clone(),
      put: async (request: FakeRequest | string, response: Response) => void store.set(keyOf(request), response),
      addAll: async (urls: string[]) => {
        for (const url of urls) store.set(keyOf(url), new Response(`cached ${url}`));
      },
    };
  };
  for (const [name, entries] of Object.entries(seed)) {
    stores.set(name, new Map(Object.entries(entries).map(([url, body]) => [keyOf(url), new Response(body)])));
  }
  return {
    stores,
    open,
    keys: async () => [...stores.keys()],
    delete: async (name: string) => stores.delete(name),
    match: async (request: FakeRequest | string) => {
      for (const store of stores.values()) {
        const hit = store.get(keyOf(request));
        if (hit) return hit.clone();
      }
      return undefined;
    },
  };
}

function loadWorker(fetchImpl: (input: FakeRequest | string) => Promise<Response>, caches = createCaches()) {
  const handlers: Record<string, Handler> = {};
  const self = {
    location: { origin: ORIGIN },
    addEventListener: (type: string, handler: Handler) => (handlers[type] = handler),
    skipWaiting: vi.fn(async () => {}),
    clients: { claim: vi.fn(async () => {}) },
  };
  const fetch = vi.fn(fetchImpl);
  new Function("self", "caches", "fetch", source)(self, caches, fetch);
  return { handlers, caches, fetch, self };
}

async function dispatch(handlers: Record<string, Handler>, type: string, extra: Record<string, unknown> = {}) {
  let waited: Promise<unknown> | undefined;
  let responded: Promise<Response> | undefined;
  handlers[type]!({
    ...extra,
    waitUntil: (promise: Promise<unknown>) => (waited = promise),
    respondWith: (promise: Promise<Response>) => (responded = promise),
  });
  await waited;
  return responded;
}

const get = (path: string, mode = "cors"): FakeRequest => ({ url: new URL(path, ORIGIN).href, method: "GET", mode });

describe("service worker", () => {
  let offline: () => Promise<Response>;
  beforeEach(() => {
    offline = () => Promise.reject(new TypeError("Failed to fetch"));
  });

  it("caches the page and the static assets it references on install", async () => {
    const html = '<script src="/_next/static/chunks/main-abc.js"></script><link rel="stylesheet" href="/_next/static/css/app-def.css">';
    const { handlers, caches, self } = loadWorker(async () => new Response(html));
    await dispatch(handlers, "install");
    const cached = [...[...caches.stores.values()][0]!.keys()];
    expect(cached).toEqual(
      expect.arrayContaining([`${ORIGIN}/`, `${ORIGIN}/_next/static/chunks/main-abc.js`, `${ORIGIN}/_next/static/css/app-def.css`]),
    );
    expect(self.skipWaiting).toHaveBeenCalled();
  });

  it("deletes caches from older versions on activate and keeps other apps' caches", async () => {
    const caches = createCaches({ "kyc-verify-old": {}, "someone-else": {} });
    const { handlers, self } = loadWorker(offline, caches);
    await dispatch(handlers, "install").catch(() => {});
    await dispatch(handlers, "activate");
    const names = await caches.keys();
    expect(names).not.toContain("kyc-verify-old");
    expect(names).toContain("someone-else");
    expect(self.clients.claim).toHaveBeenCalled();
  });

  it("serves pages from the network first and refreshes the cached copy", async () => {
    const { handlers, caches } = loadWorker(async () => new Response("fresh page"));
    const response = await dispatch(handlers, "fetch", { request: get("/", "navigate") });
    expect(await response!.text()).toBe("fresh page");
    expect(await (await caches.match(`${ORIGIN}/`))!.text()).toBe("fresh page");
  });

  it("falls back to the cached page when offline", async () => {
    const caches = createCaches({ "kyc-verify-any": { "/": "cached page" } });
    const { handlers } = loadWorker(offline, caches);
    const response = await dispatch(handlers, "fetch", { request: get("/?step=2", "navigate") });
    expect(await response!.text()).toBe("cached page");
  });

  it("serves hashed static assets from the cache before the network", async () => {
    const caches = createCaches({ "kyc-verify-any": { "/_next/static/chunks/a.js": "from cache" } });
    const { handlers, fetch } = loadWorker(offline, caches);
    const response = await dispatch(handlers, "fetch", { request: get("/_next/static/chunks/a.js") });
    expect(await response!.text()).toBe("from cache");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("caches a static asset the first time it is fetched", async () => {
    const { handlers, caches } = loadWorker(async () => new Response("chunk"));
    await dispatch(handlers, "fetch", { request: get("/_next/static/chunks/lazy.js") });
    expect(await (await caches.match(`${ORIGIN}/_next/static/chunks/lazy.js`))!.text()).toBe("chunk");
  });

  it.each([
    ["a POST request", { url: `${ORIGIN}/`, method: "POST", mode: "cors" }],
    ["a cross-origin request", { url: "https://fonts.example/font.woff2", method: "GET", mode: "cors" }],
    ["an uncached API-like request", { url: `${ORIGIN}/api/data`, method: "GET", mode: "cors" }],
  ])("leaves %s to the browser", async (_, request) => {
    const { handlers } = loadWorker(async () => new Response("network"));
    expect(await dispatch(handlers, "fetch", { request })).toBeUndefined();
  });
});
