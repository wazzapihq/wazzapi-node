import { describe, expect, test } from "bun:test";

import {
	PullSubscriptionConsumer,
	WazzapiClient,
	WazzapiCursorExpiredError,
} from "../src";

type RequestInput = string | URL | Request;

describe("pull consumer", () => {
	test("does not save offset when a callback fails", async () => {
		const store = { value: null as number | null };
		const client = new WazzapiClient({
			baseUrl: "https://api.example.com",
			fetch: async () =>
				new Response(
					JSON.stringify({
						events: [
							{
								schema_version: 1,
								id: "d1",
								event_id: "evt_aaa",
								event_type: "message.received",
								timestamp: "2026-08-23T00:00:00Z",
								organization_id: "org",
								pull_subscription_id: "sub_1",
								sequence: 1,
								data: {},
							},
						],
						next_offset: 2,
						has_more: false,
					}),
					{ status: 200, headers: { "content-type": "application/json" } },
				),
		});
		const consumer = new PullSubscriptionConsumer({
			client,
			subscriptionId: "sub_1",
			token: "wzpull_live_x",
			offsetStore: {
				load: () => store.value,
				save: (offset) => {
					store.value = offset;
				},
			},
			onEvent: () => {
				throw new Error("boom");
			},
		});
		await expect(consumer.consumeOnce()).rejects.toThrow("boom");
		expect(store.value).toBeNull();
	});

	test("raises typed cursor expired errors", async () => {
		const client = new WazzapiClient({
			baseUrl: "https://api.example.com",
			fetch: async (_input: RequestInput) =>
				new Response(
					JSON.stringify({
						detail: {
							code: "cursor_expired",
							message: "The requested offset is older than the retained Pull backlog.",
							earliest_offset: 200,
							current_offset: 240,
						},
					}),
					{ status: 410, headers: { "content-type": "application/json" } },
				),
		});
		const consumer = new PullSubscriptionConsumer({
			client,
			subscriptionId: "sub_1",
			token: "wzpull_live_x",
			offsetStore: {
				load: () => 1,
				save: () => undefined,
			},
			onEvent: async () => undefined,
		});
		await expect(consumer.consumeOnce()).rejects.toBeInstanceOf(
			WazzapiCursorExpiredError,
		);
	});
});
