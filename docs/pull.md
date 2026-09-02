# Pull events

Use Pull when the consumer cannot expose a public HTTPS webhook. The SDK long-polls the same event types webhooks deliver.

Management uses the org API key. Polling uses the dedicated Pull token returned on create/rotate (`wzpull_...`).

## Create a subscription

```ts
import { WazzapiClient } from "@wazzapi/wazzapi";

const client = new WazzapiClient({ apiKey: process.env.WAZZAPI_API_KEY });
const created = await client.pullSubscriptions.create(
  ["message.received", "device.connection_failed"],
  "private CRM consumer",
);

// token is visible once — store it securely
const token = created.token;
```

## Consume events

`PullSubscriptionConsumer` persists `next_offset` only after `onEvent` succeeds for the whole batch. Use a durable store; an in-memory integer is lost on restart.

See `examples/pull-events.ts`.

```ts
import { PullSubscriptionConsumer } from "@wazzapi/wazzapi";

const consumer = new PullSubscriptionConsumer({
  client,
  subscriptionId: created.id,
  token: token ?? "",
  offsetStore,
  timeout: 50,
  onEvent: async (event) => {
    // Deduplicate by event.event_id
    console.log(event.sequence, event.event_id, event.event_type);
  },
});

await consumer.run();
```

Set a transport timeout of server `timeout` + 10 seconds (the consumer does this). One active poller per subscription; a second poller raises `WazzapiPollerConflictError`. An offset older than retained data raises `WazzapiCursorExpiredError`.
