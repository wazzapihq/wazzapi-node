import { describe, expect, test } from "bun:test";

import {
	EVENT_HEADER,
	EVENT_ID_HEADER,
	generateWebhookSignature,
	parseWebhook,
	SIGNATURE_HEADER,
	verifyWebhookSignature,
	WazzapiWebhookParseError,
	WazzapiWebhookVerificationError,
	WebhookHandler,
} from "../src";

const SECRET = "super-secret";

const MESSAGE_PAYLOAD = {
	id: "97e1d724-f38d-46f6-bc4c-d9e0f4cf9285",
	event_type: "message.received",
	timestamp: "2026-04-26T09:15:30Z",
	organization_id: "0f1d6e38-d6bc-49be-9c39-1fcf2f946d7e",
	webhook_id: "a17d6351-d8f6-4cd8-ae0e-fce090afdb8f",
	data: {
		message_id: "f4fd147d-e2a8-4d52-9eb5-98a72f5b90ab",
		whatsapp_message_id: "wamid.123",
		phone_number: "6281234567890",
		account_name: "Support Device",
		status: "delivered",
		direction: "inbound",
		message_type: "text",
		failure_reason: null,
		reason: null,
		sent_at: null,
		delivered_at: "2026-04-26T09:15:29Z",
		read_at: null,
		failed_at: null,
		whatsapp_account_id: "c053d8ef-6c19-4ecb-9cc5-a4a64be79d92",
		campaign_id: null,
		batch_id: null,
	},
};

function encode(payload: unknown): string {
	return JSON.stringify(payload);
}

describe("webhooks", () => {
	test("generate and verify signature", () => {
		const payload = encode(MESSAGE_PAYLOAD);
		const signature = generateWebhookSignature(payload, SECRET);

		expect(signature.startsWith("sha256=")).toBe(true);
		expect(verifyWebhookSignature(payload, signature, SECRET)).toBe(true);
		expect(verifyWebhookSignature(payload, "sha256=deadbeef", SECRET)).toBe(
			false,
		);
	});

	test("verifies and parses message webhook", () => {
		const payload = encode(MESSAGE_PAYLOAD);
		const handler = new WebhookHandler(SECRET);
		const headers = {
			[SIGNATURE_HEADER]: handler.generateSignature(payload),
			[EVENT_HEADER]: "message.received",
			[EVENT_ID_HEADER]: "evt_1",
		};

		const parsed = handler.verifyAndParse(payload, headers);
		expect(parsed.event_type).toBe("message.received");
		expect(parsed.data.phone_number).toBe("6281234567890");
		expect(parsed.timestamp instanceof Date).toBe(true);
	});

	test("verifies and parses reaction webhook", () => {
		const reactionPayload = {
			id: "e4a92c11-7d5b-42b0-9f12-2d4f0a8b6c3e",
			event_type: "message.reaction",
			timestamp: "2026-12-26T11:59:00Z",
			organization_id: "0f1d6e38-d6bc-49be-9c39-1fcf2f946d7e",
			webhook_id: "a17d6351-d8f6-4cd8-ae0e-fce090afdb8f",
			data: {
				device_id: "16ae7359-d542-435d-ac7d-5d154857a7e8",
				whatsapp_account_id: "16ae7359-d542-435d-ac7d-5d154857a7e8",
				conversation_id: "2c8c9c7c-4a28-4d9f-8d8e-b83ca8012f1d",
				sender: "6281234567890",
				phone_number: "6281234567890",
				sender_lid: "251453205643418@lid",
				phone_resolved: true,
				target_message_id: "5c2d9f7b-41c8-4c5c-96f9-89a99322c4f8",
				target_whatsapp_message_id: "3EB0A1B2C3D4E5F6",
				target_direction: "outbound",
				emoji: "👍",
				action: "added",
				timestamp: "2026-12-26T11:59:00Z",
			},
		};
		const payload = encode(reactionPayload);
		const handler = new WebhookHandler(SECRET);
		const headers = {
			[SIGNATURE_HEADER]: handler.generateSignature(payload),
			[EVENT_HEADER]: "message.reaction",
			[EVENT_ID_HEADER]: "evt_react_1",
		};

		const parsed = handler.verifyAndParse(payload, headers);
		expect(parsed.event_type).toBe("message.reaction");
		if (parsed.event_type === "message.reaction") {
			expect(parsed.data.sender).toBe("6281234567890");
			expect(parsed.data.emoji).toBe("👍");
			expect(parsed.data.action).toBe("added");
			expect(parsed.data.timestamp instanceof Date).toBe(true);
		}
	});

	test("parseWebhook helper works", () => {
		const payload = encode(MESSAGE_PAYLOAD);
		const handler = new WebhookHandler(SECRET);
		const headers = {
			[SIGNATURE_HEADER]: handler.generateSignature(payload),
			[EVENT_HEADER]: "message.received",
			[EVENT_ID_HEADER]: "evt_1",
		};

		const parsed = parseWebhook(payload, headers, SECRET);
		expect(parsed.event_type).toBe("message.received");
	});

	test("rejects invalid headers", () => {
		const payload = encode(MESSAGE_PAYLOAD);
		const handler = new WebhookHandler(SECRET);

		expect(() => {
			handler.verifyAndParse(payload, {});
		}).toThrow(WazzapiWebhookVerificationError);
	});

	test("rejects invalid json", () => {
		const handler = new WebhookHandler(SECRET);
		const payload = "not-json";
		const headers = {
			[SIGNATURE_HEADER]: handler.generateSignature(payload),
			[EVENT_HEADER]: "message.received",
			[EVENT_ID_HEADER]: "evt_1",
		};

		expect(() => {
			handler.verifyAndParse(payload, headers);
		}).toThrow(WazzapiWebhookParseError);
	});
});
