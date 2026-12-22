import { describe, expect, it, vi } from "vitest";
import { keyStore } from "../../bunny-worker/src/core";

const KEY = { kid: "k1", kty: "RSA", n: "x", e: "AQAB" };

describe("Bunny: Google sign-in keys", () => {
  it("keeps the keys for as long as Google says", async () => {
    let t = 0;
    const download = vi.fn(async () => ({ keys: [KEY], maxAge: 3600 }));
    const store = keyStore(download, () => t);
    await store.get();
    await store.get();
    expect(download).toHaveBeenCalledTimes(1);
    t = 3601 * 1000;
    await store.get();
    expect(download).toHaveBeenCalledTimes(2);
  });
  it("never saves a failed or empty download", async () => {
    const download = vi
      .fn()
      .mockRejectedValueOnce(new Error("HTTP 503"))
      .mockResolvedValueOnce({ keys: undefined, maxAge: 3600 })
      .mockResolvedValueOnce({ keys: [KEY], maxAge: 3600 });
    const store = keyStore(download, () => 0);
    await expect(store.get()).rejects.toThrow("503");
    await expect(store.get()).rejects.toThrow("unavailable");
    await expect(store.get()).resolves.toEqual([KEY]);
  });
  it("downloads again for a new key, but at most once a minute", async () => {
    let t = 0;
    const download = vi.fn(async () => ({ keys: [KEY], maxAge: 3600 }));
    const store = keyStore(download, () => t);
    await store.get();
    expect(store.refreshIfOld()).toBe(false); // just downloaded: a fake key id can't force a new download
    t = 61_000;
    expect(store.refreshIfOld()).toBe(true);
    await store.get();
    expect(download).toHaveBeenCalledTimes(2);
  });
  it("ignores a silly cache time", async () => {
    let t = 0;
    const download = vi.fn(async () => ({ keys: [KEY], maxAge: Number.NaN }));
    const store = keyStore(download, () => t);
    await store.get();
    t = 3599 * 1000;
    await store.get();
    expect(download).toHaveBeenCalledTimes(1);
  });
});
