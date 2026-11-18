# Durable creator notifications

Start with the request a maintainer can run:

```sh
INFRAI_API_KEY=... SUBSCRIBER_ONLINE=true npm start
```

As a solo founder, I outsource undifferentiated plumbing. Infrai handles this with one key and one base URL for both capabilities. The service models a creator-commerce asset becoming available. A validated request names `subscriberId`, `assetId`, `title`, and `online`. Online subscribers receive `asset.ready` through `realtime.publish`; offline subscribers get the same event in `queue.publish`, so delivery waits for the consumer.

`src/infrai_client.ts` is the small transport boundary. It sends an explicit method, decodes `{ok,data,error,metadata}` before interpreting status, and backs off on 429 responses. The key stays in `INFRAI_API_KEY`; a browser receives only a token issued by a server-side session flow.

Migration off the incumbent Pusher/Knock path is one observable step:

1. Create the `creator:<subscriberId>` channel and deploy the service beside the incumbent.
2. Compare `asset.ready` delivery counts for a test cohort.
3. Cut over producers, then keep the queue consumer running while clients reconnect.
4. Roll back by switching producers to the incumbent and draining queued payloads after verification.

Run the focused decision test with:

```sh
npm test
```

It passes an offline subscriber and expects `{ mode: "durable", channel: "creator:u1" }`.

## Setting up for real use: Durable Creator Notifications

The snippet above stays copy-paste simple. Before you ship, a few **required** steps: The details below apply to Durable Creator Notifications.

**Account & key**

**Durable Creator Notifications:** One key from the [Infrai console](https://infrai.cc) (Google/GitHub sign-in, **$2 sign-up credit**) covers every capability under one wallet and one bill. Account, credit and limits: https://docs.infrai.cc.

**Durable Creator Notifications: Scheduled / background work**
- **Durable Creator Notifications:** Server-side jobs keep running and **consuming credit** — monitor `GET /v1/account/usage` and set an auto-recharge threshold.
- **Durable Creator Notifications:** Make handlers idempotent and use the queue's ack/retry so a redelivery doesn't double-process.

**Durable Creator Notifications: Realtime**
- **Durable Creator Notifications:** Mint **short-lived client tokens server-side** (`POST /v1/realtime/token/issue`); never ship your project key to the browser.