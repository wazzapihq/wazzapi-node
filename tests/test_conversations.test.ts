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

function sampleConversation() {
	return {
		id: "conv_1",
		whatsapp_account_id: "acc_1",
		contact_id: "contact_1",
		remote_jid: "6281234567890@s.whatsapp.net",
		phone_number: "6281234567890",
		is_group: false,
		status: "open",
		unread_count: 2,
		archived: false,
		archived_at: null,
		muted_until: "2026-12-18T00:00:00Z",
		marked_unread: false,
		pinned: true,
		labels: [{ id: "lbl_1", name: "VIP", color: "#22c55e" }],
		created_at: "2026-12-17T00:00:00Z",
		updated_at: "2026-12-17T01:00:00Z",
	};
}

describe("conversations resource", () => {
	test("list uses keyset pagination and filter params", async () => {
		let seenUrl = "";
		const client = new WazzapiClient({
			baseUrl: "https://api.example.com",
			apiKey: "org-key",
			fetch: async (input: RequestInput) => {
				seenUrl = resolveRequestUrl(input);
				return new Response(
					JSON.stringify({
						conversations: [sampleConversation()],
						next_cursor: "cursor_2",
						has_more: true,
						limit: 25,
						archived_count: 3,
					}),
					{ status: 200, headers: { "content-type": "application/json" } },
				);
			},
		});

		const res = await client.conversations.list({
			limit: 25,
			cursor: "cursor_1",
			archived: false,
			unread: true,
			is_group: false,
			pinned: true,
		});

		expect(res.next_cursor).toBe("cursor_2");
		expect(res.has_more).toBe(true);
		expect(res.archived_count).toBe(3);
		expect(res.conversations[0]?.muted_until).toBeInstanceOf(Date);
		expect(seenUrl).toContain("cursor=cursor_1");
		expect(seenUrl).toContain("archived=false");
		expect(seenUrl).toContain("unread=true");
		expect(seenUrl).toContain("is_group=false");
		expect(seenUrl).toContain("pinned=true");
	});

	test("listMessages, searchMessages, reply, clearMessages, and delete", async () => {
		const seen: Array<{ method: string; url: string }> = [];
		const client = new WazzapiClient({
			baseUrl: "https://api.example.com",
			apiKey: "org-key",
			fetch: async (input: RequestInput, init?: RequestInit) => {
				const method = init?.method ?? "GET";
				const url = resolveRequestUrl(input);
				seen.push({ method, url });
				const { pathname } = new URL(url);

				if (method === "GET" && pathname.endsWith("/messages")) {
					return new Response(
						JSON.stringify({
							messages: [
								{
									id: "msg_1",
									direction: "inbound",
									content: "Hello",
									status: "received",
									message_type: "text",
									phone_number: "6281234567890",
									quote_delivered: true,
									created_at: "2026-12-17T01:00:00Z",
								},
							],
							next_cursor: "msg_0",
							has_more: true,
							limit: 50,
							has_more_older: true,
							has_more_newer: false,
							older_cursor: "msg_0",
							newer_cursor: "msg_1",
						}),
						{ status: 200, headers: { "content-type": "application/json" } },
					);
				}

				if (method === "GET" && pathname.endsWith("/messages/search")) {
					return new Response(
						JSON.stringify({
							messages: [
								{
									message_id: "msg_1",
									snippet: "Hello world",
									match_ranges: [[0, 5]],
									direction: "inbound",
									created_at: "2026-12-17T01:00:00Z",
									message_type: "text",
								},
							],
							limit: 20,
						}),
						{ status: 200, headers: { "content-type": "application/json" } },
					);
				}

				if (method === "POST" && pathname.endsWith("/reply")) {
					return new Response(
						JSON.stringify({
							success: true,
							message_id: "msg_2",
							conversation_id: "conv_1",
							status: "queued",
							message_type: "image",
							quote_delivered: true,
						}),
						{ status: 200, headers: { "content-type": "application/json" } },
					);
				}

				if (method === "DELETE") {
					return new Response(
						JSON.stringify({
							success: true,
							conversation_id: "conv_1",
							deleted_messages: 12,
						}),
						{ status: 200, headers: { "content-type": "application/json" } },
					);
				}

				return new Response("Not found", { status: 404 });
			},
		});

		const msgs = await client.conversations.listMessages("conv_1", {
			limit: 50,
			cursor: "msg_1",
			direction: "around",
		});
		expect(msgs.has_more).toBe(true);
		expect(msgs.older_cursor).toBe("msg_0");
		expect(seen[0]?.url).toContain("direction=around");

		const search = await client.conversations.searchMessages("conv_1", {
			q: "Hello",
			limit: 20,
		});
		expect(search.messages[0]?.message_id).toBe("msg_1");
		expect(search.messages[0]?.created_at).toBeInstanceOf(Date);

		const reply = await client.conversations.reply("conv_1", {
			message_type: "image",
			media_upload_id: "upl_1",
			reply_to_message_id: "msg_1",
		});
		expect(reply.quote_delivered).toBe(true);

		const cleared = await client.conversations.clearMessages("conv_1");
		expect(cleared.deleted_messages).toBe(12);

		const deleted = await client.conversations.delete("conv_1");
		expect(deleted.deleted_messages).toBe(12);
	});
});
