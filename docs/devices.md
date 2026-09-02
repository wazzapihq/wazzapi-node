# Devices

Inspect WhatsApp devices available to your organization.

## List devices

```ts
import { WazzapiClient } from "@wazzapi/wazzapi";

const client = new WazzapiClient({ apiKey: process.env.WAZZAPI_API_KEY });
const response = await client.devices.list({
  limit: 50,
  status: "connected",
  sort_by: "created_at",
  sort_order: "desc",
});

for (const device of response.devices) {
  console.log(device.id, device.name, device.status, device.phone_number);
}
```

Supported filters from the public API reference include:

- `limit`
- `offset`
- `status`
- `search`
- `sort_by`
- `sort_order`

## Get a device

```ts
const device = await client.devices.get("device-id");

console.log(device.name, device.session_name, device.timezone);
console.log(device.daily_message_limit, device.message_delay_ms);
```

## Pair with a phone code

Request a WhatsApp linking code instead of a QR. The API stores digits only (`628…`); WhatsApp on the phone still asks for `+62…`.

```ts
const pairing = await client.devices.pairPhone("device-id", "6281234567890");
console.log(pairing.linking_code);
```
