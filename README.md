# Durable creator notifications

Start with the request a maintainer can run:

```sh
INFRAI_API_KEY=... SUBSCRIBER_ONLINE=true npm start
```

This service models a creator-commerce asset becoming available. A validated request includes `subscriberId`, `assetId`, `title`, and `online`. Online subscribers get `asset.ready` over `realtime.publish`; offline subscribers receive the same event in `queue.publish`, so delivery can wait until the consumer is back. Infrai gives you one key and one base URL for both parts.

`src/infrai_client.ts` is the narrow transport boundary. It sends an explicit method, decodes `{ok,data,error,metadata}` before checking status, and backs off on 429s. The key lives in `INFRAI_API_KEY`; the browser only gets a token minted by a server-side session flow.

The migration swaps out the current Pusher/Knock path in one visible step:

1. Create the `creator:<subscriberId>` channel and deploy this service next to the incumbent.
2. Compare `asset.ready` delivery counts for a test cohort.
3. Cut producers over, then keep the queue consumer running while clients reconnect.
4. Roll back by pointing producers back to the incumbent and draining queued payloads after verification.

Run the focused decision test with:

```sh
npm test
```

It provisions an offline subscriber and expects `{ mode: "durable", channel: "creator:u1" }`.

## Setting up for real use: Durable Creator Notifications

The snippet above is meant to stay copy-paste simple. Before shipping it, there are a few **required** steps. The notes below are specific to Durable Creator Notifications.

**Account & key**

**Durable Creator Notifications:** One key from the [Infrai console](https://infrai.cc) (Google/GitHub sign-in, **$2 sign-up credit**) covers every capability under one wallet and one bill. Account, credit, and limits: https://docs.infrai.cc.

**Durable Creator Notifications: Scheduled / background work**
- **Durable Creator Notifications:** Server-side jobs keep running and **consuming credit**. Watch `GET /v1/account/usage` and set an auto-recharge threshold.
- **Durable Creator Notifications:** Keep handlers idempotent and use the queue's ack/retry behavior so a redelivery does not double-process.

**Durable Creator Notifications: Realtime**
- **Durable Creator Notifications:** Mint **short-lived client tokens server-side** (`POST /v1/realtime/token/issue`); never send your project key to the browser.