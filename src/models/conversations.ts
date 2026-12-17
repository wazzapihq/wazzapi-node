import {
	cloneObject,
	mapArray,
	type WazzapiModel,
	withDateFields,
} from "./base";

export interface ConversationLabelItem extends WazzapiModel {
	id: string;
	name: string;
	color?: string | null;
}

export interface ConversationItem extends WazzapiModel {
	id: string;
	whatsapp_account_id: string;
	contact_id?: string | null;
	remote_jid?: string | null;
	phone_number?: string | null;
	is_group?: boolean;
	group_subject?: string | null;
	status: string;
	assignee_user_id?: string | null;
	agent_paused?: boolean;
	subject?: string | null;
	last_message_preview?: string | null;
	last_message_at?: Date | null;
	last_inbound_at?: Date | null;
	last_outbound_at?: Date | null;
	unread_count: number;
	archived?: boolean;
	archived_at?: Date | null;
	muted_until?: Date | null;
	marked_unread?: boolean;
	created_at: Date;
	updated_at: Date;
	contact_name?: string | null;
	contact_whatsapp_name?: string | null;
	contact_profile_picture_url?: string | null;
	display_name?: string | null;
	pinned?: boolean;
	chat_group_id?: string | null;
	labels?: ConversationLabelItem[];
}

export interface ConversationListResponse extends WazzapiModel {
	conversations: ConversationItem[];
	next_cursor?: string | null;
	has_more: boolean;
	limit: number;
	archived_count?: number | null;
}

export interface ConversationUpdateRequest extends WazzapiModel {
	status?: string | null;
	assignee_user_id?: string | null;
	clear_assignee?: boolean;
	mark_read?: boolean;
	archived?: boolean | null;
	muted_until?: Date | string | null;
	marked_unread?: boolean | null;
	agent_paused?: boolean | null;
	pinned?: boolean | null;
	chat_group_id?: string | null;
	clear_chat_group?: boolean;
	label_ids?: string[] | null;
	contact_id?: string | null;
}

export interface ConversationMessageItem extends WazzapiModel {
	id: string;
	direction: string;
	content: string;
	status: string;
	message_type: string;
	phone_number: string;
	source?: string | null;
	media_type?: string | null;
	media_url?: string | null;
	media_filename?: string | null;
	media_mimetype?: string | null;
	whatsapp_message_id?: string | null;
	payload?: Record<string, unknown> | null;
	sender_name?: string | null;
	chat_type?: string;
	group_jid?: string | null;
	group_name?: string | null;
	created_at: Date;
	sent_at?: Date | null;
	delivered_at?: Date | null;
	read_at?: Date | null;
	reply_to_message_id?: string | null;
	reply_to_whatsapp_id?: string | null;
	quote_preview?: string | null;
	quote_message_type?: string | null;
	quote_sender_label?: string | null;
	quote_delivered?: boolean | null;
	starred_at?: Date | null;
	reactions?: Record<string, unknown> | null;
	deleted_at?: Date | null;
	edited_at?: Date | null;
}

export interface ConversationMessageListResponse extends WazzapiModel {
	messages: ConversationMessageItem[];
	next_cursor?: string | null;
	has_more: boolean;
	limit: number;
	has_more_older?: boolean | null;
	has_more_newer?: boolean | null;
	older_cursor?: string | null;
	newer_cursor?: string | null;
}

export interface ConversationMessageSearchHit extends WazzapiModel {
	message_id: string;
	snippet: string;
	match_ranges: number[][];
	direction: string;
	created_at: Date;
	message_type: string;
}

export interface ConversationMessageSearchResponse extends WazzapiModel {
	messages: ConversationMessageSearchHit[];
	limit: number;
}

export interface ConversationReplyRequest extends WazzapiModel {
	content?: string | null;
	caption?: string | null;
	message_type?: string;
	media_url?: string | null;
	media_base64?: string | null;
	media_upload_id?: string | null;
	media_type?: string | null;
	filename?: string | null;
	mimetype?: string | null;
	whatsapp_account_id?: string | null;
	reply_to_message_id?: string | null;
	reply_to_whatsapp_id?: string | null;
}

export interface ConversationReplyResponse extends WazzapiModel {
	success: boolean;
	message_id: string;
	conversation_id: string;
	status: string;
	message_type?: string;
	quote_delivered?: boolean | null;
}

export interface ConversationClearResponse extends WazzapiModel {
	success: boolean;
	conversation_id: string;
	deleted_messages: number;
}

export interface ConversationDeleteResponse extends WazzapiModel {
	success: boolean;
	conversation_id: string;
	deleted_messages: number;
}

export function parseConversationItem(input: unknown): ConversationItem {
	return withDateFields<ConversationItem>(input, [
		"last_message_at",
		"last_inbound_at",
		"last_outbound_at",
		"archived_at",
		"muted_until",
		"created_at",
		"updated_at",
	]);
}

export function parseConversationListResponse(
	input: unknown,
): ConversationListResponse {
	const output = cloneObject<ConversationListResponse>(input);
	const typed =
		typeof input === "object" && input
			? (input as { conversations?: unknown })
			: undefined;
	output.conversations = mapArray(typed?.conversations, parseConversationItem);
	return output;
}

export function parseConversationMessageItem(
	input: unknown,
): ConversationMessageItem {
	return withDateFields<ConversationMessageItem>(input, [
		"created_at",
		"sent_at",
		"delivered_at",
		"read_at",
		"starred_at",
		"deleted_at",
		"edited_at",
	]);
}

export function parseConversationMessageListResponse(
	input: unknown,
): ConversationMessageListResponse {
	const output = cloneObject<ConversationMessageListResponse>(input);
	const typed =
		typeof input === "object" && input
			? (input as { messages?: unknown })
			: undefined;
	output.messages = mapArray(typed?.messages, parseConversationMessageItem);
	return output;
}

export function parseConversationMessageSearchHit(
	input: unknown,
): ConversationMessageSearchHit {
	return withDateFields<ConversationMessageSearchHit>(input, ["created_at"]);
}

export function parseConversationMessageSearchResponse(
	input: unknown,
): ConversationMessageSearchResponse {
	const output = cloneObject<ConversationMessageSearchResponse>(input);
	const typed =
		typeof input === "object" && input
			? (input as { messages?: unknown })
			: undefined;
	output.messages = mapArray(
		typed?.messages,
		parseConversationMessageSearchHit,
	);
	return output;
}

export function parseConversationReplyResponse(
	input: unknown,
): ConversationReplyResponse {
	return cloneObject<ConversationReplyResponse>(input);
}

export function parseConversationClearResponse(
	input: unknown,
): ConversationClearResponse {
	return cloneObject<ConversationClearResponse>(input);
}

export function parseConversationDeleteResponse(
	input: unknown,
): ConversationDeleteResponse {
	return cloneObject<ConversationDeleteResponse>(input);
}
