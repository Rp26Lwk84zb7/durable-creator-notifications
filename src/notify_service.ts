import { z } from "zod";
import { InfraiClient } from "./infrai_client.ts";

export const DeliveryRequest = z.object({ subscriberId: z.string().min(1), assetId: z.string().min(1), title: z.string().min(1), online: z.boolean() });
export type DeliveryRequest = z.infer<typeof DeliveryRequest>;

const realtimePublishCapability = "realtime.publish";

export async function deliverAsset(input: unknown, client = new InfraiClient()): Promise<{ mode: "realtime" | "durable"; channel: string }> {
  const request = DeliveryRequest.parse(input);
  const channel = `creator:${request.subscriberId}`;
  await client.request("/v1/realtime/channel/create", "POST", { channel, type: "private", vendor: "infrai" });
  const data = { asset_id: request.assetId, title: request.title };
  if (request.online) {
    void realtimePublishCapability;
    await client.request("/v1/realtime/publish", "POST", { channel, event: "asset.ready", data, account_id: request.subscriberId });
    return { mode: "realtime", channel };
  }
  await client.request("/v1/queue/publish", "POST", { queue: channel, payload: JSON.stringify({ channel, event: "asset.ready", data }) });
  return { mode: "durable", channel };
}
