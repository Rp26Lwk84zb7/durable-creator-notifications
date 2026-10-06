import { deliverAsset } from "./notify_service.ts";

const input = { subscriberId: process.env.SUBSCRIBER_ID ?? "subscriber-demo", assetId: process.env.ASSET_ID ?? "asset-demo", title: process.env.ASSET_TITLE ?? "Download is ready", online: process.env.SUBSCRIBER_ONLINE === "true" };
const result = await deliverAsset(input);
console.log(JSON.stringify(result));
