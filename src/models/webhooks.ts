import { cloneObject, type WazzapiModel, withDateFields } from "./base";

export type MessageWebhookEvent =
	| "message.received"
	| "message.sent"
	| "message.delivered"
	| "message.read"
	| "message.failed";

export type ReactionWebhookEvent = "message.reaction";

export type DeviceWebhookEvent =
	| "device.connected"
	| "device.disconnected"
	| "device.connection_failed";
export type WebhookEvent =
	| MessageWebhookEvent
	| ReactionWebhookEvent
	| DeviceWebhookEvent;

export interface PublicWebhookMessageData extends WazzapiModel {
	message_id: string;
	whatsapp_message_id?: string | null;
	phone_number: string;
	account_name?: string | null;
	status: string;
	direction: string;
	message_type: string;
	content?: string | null;
	conversation_id?: string | null;
	media_type?: string | null;
	media_url?: string | null;
	media_filename?: string | null;
	media_mimetype?: string | null;
	payload?: Record<string, unknown> | null;
	sender_name?: string | null;
	source?: string | null;
	chat_type?: string | null;
	group_jid?: string | null;
	group_name?: string | null;
	reply_to_message_id?: string | null;
	reply_to_whatsapp_id?: string | null;
	quote_preview?: string | null;
	quote_message_type?: string | null;
	quote_sender_label?: string | null;
	created_at?: Date | null;
	message?: Record<string, unknown> | null;
	failure_reason?: string | null;
	reason?: string | null;
	sent_at?: Date | null;
	delivered_at?: Date | null;
	read_at?: Date | null;
	failed_at?: Date | null;
	whatsapp_account_id: string;
	campaign_id?: string | null;
	batch_id?: string | null;
}

export interface PublicWebhookReactionData extends WazzapiModel {
	device_id: string;
	whatsapp_account_id: string;
	account_name?: string | null;
	conversation_id?: string | null;
	chat_jid?: string | null;
	chat_type?: string | null;
	group_jid?: string | null;
	sender: string;
	phone_number?: string | null;
	sender_lid?: string | null;
	phone_resolved?: boolean | null;
	sender_name?: string | null;
	target_message_id?: string | null;
	target_whatsapp_message_id?: string | null;
	target_direction?: string | null;
	reaction_message_id?: string | null;
	emoji: string;
	action: "added" | "removed";
	timestamp: Date;
}

export interface PublicWebhookDeviceData extends WazzapiModel {
	message_id: string;
	whatsapp_message_id?: string | null;
	phone_number: string;
	account_name?: string | null;
	status: string;
	direction: string;
	message_type: string;
	failure_reason?: string | null;
	reason?: string | null;
	sent_at?: Date | null;
	delivered_at?: Date | null;
	read_at?: Date | null;
	failed_at?: Date | null;
	whatsapp_account_id: string;
	campaign_id?: string | null;
	batch_id?: string | null;
}

export interface PublicMessageWebhook extends WazzapiModel {
	id: string;
	event_type: MessageWebhookEvent;
	timestamp: Date;
	organization_id: string;
	webhook_id: string;
	data: PublicWebhookMessageData;
	schema_version?: number;
	event_id?: string;
	sequence?: number | null;
	pull_subscription_id?: string | null;
}

export interface PublicReactionWebhook extends WazzapiModel {
	id: string;
	event_type: ReactionWebhookEvent;
	timestamp: Date;
	organization_id: string;
	webhook_id: string;
	data: PublicWebhookReactionData;
	schema_version?: number;
	event_id?: string;
	sequence?: number | null;
	pull_subscription_id?: string | null;
}

export interface PublicDeviceWebhook extends WazzapiModel {
	id: string;
	event_type: DeviceWebhookEvent;
	timestamp: Date;
	organization_id: string;
	webhook_id: string;
	data: PublicWebhookDeviceData;
	schema_version?: number;
	event_id?: string;
	sequence?: number | null;
	pull_subscription_id?: string | null;
}

export type WebhookPayload =
	| PublicMessageWebhook
	| PublicReactionWebhook
	| PublicDeviceWebhook;

export function parsePublicWebhookMessageData(
	input: unknown,
): PublicWebhookMessageData {
	return withDateFields<PublicWebhookMessageData>(input, [
		"sent_at",
		"delivered_at",
		"read_at",
		"failed_at",
		"created_at",
	]);
}

export function parsePublicWebhookReactionData(
	input: unknown,
): PublicWebhookReactionData {
	return withDateFields<PublicWebhookReactionData>(input, ["timestamp"]);
}

export function parsePublicWebhookDeviceData(
	input: unknown,
): PublicWebhookDeviceData {
	return withDateFields<PublicWebhookDeviceData>(input, [
		"sent_at",
		"delivered_at",
		"read_at",
		"failed_at",
	]);
}

export function parsePublicMessageWebhook(
	input: unknown,
): PublicMessageWebhook {
	const output = withDateFields<PublicMessageWebhook>(input, ["timestamp"]);
	const typedInput =
		typeof input === "object" && input
			? (input as { data?: unknown })
			: undefined;
	output.data = parsePublicWebhookMessageData(typedInput?.data);
	return output;
}

export function parsePublicReactionWebhook(
	input: unknown,
): PublicReactionWebhook {
	const output = withDateFields<PublicReactionWebhook>(input, ["timestamp"]);
	const typedInput =
		typeof input === "object" && input
			? (input as { data?: unknown })
			: undefined;
	output.data = parsePublicWebhookReactionData(typedInput?.data);
	return output;
}

export function parsePublicDeviceWebhook(input: unknown): PublicDeviceWebhook {
	const output = withDateFields<PublicDeviceWebhook>(input, ["timestamp"]);
	const typedInput =
		typeof input === "object" && input
			? (input as { data?: unknown })
			: undefined;
	output.data = parsePublicWebhookDeviceData(typedInput?.data);
	return output;
}

export function parseWebhookPayload(input: unknown): WebhookPayload {
	const output = cloneObject<WazzapiModel>(input);
	if (typeof output.event_type !== "string") {
		const error = new TypeError("Webhook payload is missing event_type");
		throw error;
	}
	if (output.event_type === "message.reaction") {
		return parsePublicReactionWebhook(output);
	}
	if (output.event_type.startsWith("message.")) {
		return parsePublicMessageWebhook(output);
	}
	if (output.event_type.startsWith("device.")) {
		return parsePublicDeviceWebhook(output);
	}
	throw new TypeError(`Unsupported webhook event type: ${output.event_type}`);
}
