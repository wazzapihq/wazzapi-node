import { describe, expect, test } from "bun:test";

import { WazzapiClient } from "../src";

type RequestInput = string | URL | Request;

function resolveRequestUrl(input: RequestInput): string {
	if (typeof input === "string") {
		return input;
	}
	if (input instanceof URL) {
		return input.toString();
	}
	return input.url;
}

describe("pull resources", () => {
	test("poll overrides authorization and long-poll timeout", async () => {
		const seen: { url?: string; headers?: Headers; timeout?: number } = {};
		const client = new WazzapiClient({
			baseUrl: "https://api.example.com",
			apiKey: "org-key",
			timeout: 30000,
			fetch: async (input: RequestInput, init?: RequestInit) => {
				seen.url = resolveRequestUrl(input);
				seen.headers = new Headers(init?.headers);
				return new Response(
					JSON.stringify({ events: [], next_offset: 0, has_more: false }),
					{ status: 200, headers: { "content-type": "application/json" } },
				);
			},
		});

		const batch = await client.pull_subscriptions.poll("sub_1", "wzpull_live_secret", {
			timeout: 60,
			poller_id: "worker-1",
			offset: 0,
		});
		expect(seen.url).toContain("/api/v1/pull/subscriptions/sub_1/events");
		expect(seen.headers?.get("Authorization")).toBe("Bearer wzpull_live_secret");
		expect(seen.headers?.get("X-Wazzapi-Poller-ID")).toBe("worker-1");
		expect(batch.next_offset).toBe(0);
	});
});
