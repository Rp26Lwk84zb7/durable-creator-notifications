import assert from "node:assert/strict";
import { deliverAsset } from "./notify_service.ts";

const calls: Array<{ path: string; body: any }> = [];
const fake = { request: async (path: string, _method: string, body: any) => { calls.push({ path, body }); return {}; } } as any;
const result = await deliverAsset({ subscriberId: "u1", assetId: "a1", title: "Ready", online: false }, fake);
assert.deepEqual(result, { mode: "durable", channel: "creator:u1" });
assert.equal(calls[1].path, "/v1/queue/publish");
assert.deepEqual(calls[1].body, {
  queue: "creator:u1",
  payload: JSON.stringify({ channel: "creator:u1", event: "asset.ready", data: { asset_id: "a1", title: "Ready" } }),
});
console.log("offline delivery selects durable queue");
