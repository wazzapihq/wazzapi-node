import * as models from "../models";
import { BaseResource } from "./base";

export class ConversationsResource extends BaseResource {
	async list(options?: {
		limit?: number;
		cursor?: string;
		status?: string;
		whatsapp_account_id?: string;
		assignee_user_id?: string;
		search?: string;
		pinned?: boolean;
		chat_group_id?: string;
		label_id?: string;
		archived?: boolean;
		unread?: boolean;
		is_group?: boolean;
	}): Promise<models.ConversationListResponse> {
		return this._client._request("GET", "/api/v1/conversations", {
			params: options,
			responseParser: models.parseConversationListResponse,
		});
	}

	async get(conversationId: string): Promise<models.ConversationItem> {
		return this._client._request(
			"GET",
			`/api/v1/conversations/${conversationId}`,
			{ responseParser: models.parseConversationItem },
		);
	}

	async update(
		conversationId: string,
		payload: models.ConversationUpdateRequest,
	): Promise<models.ConversationItem> {
		return this._client._request(
			"PATCH",
			`/api/v1/conversations/${conversationId}`,
			{
				jsonBody: payload,
				responseParser: models.parseConversationItem,
			},
		);
	}

	async listMessages(
		conversationId: string,
		options?: {
			limit?: number;
			cursor?: string;
			direction?: "older" | "newer" | "around";
		},
	): Promise<models.ConversationMessageListResponse> {
		return this._client._request(
			"GET",
			`/api/v1/conversations/${conversationId}/messages`,
			{
				params: options,
				responseParser: models.parseConversationMessageListResponse,
			},
		);
	}

	async list_messages(
		conversationId: string,
		options?: {
			limit?: number;
			cursor?: string;
			direction?: "older" | "newer" | "around";
		},
	): Promise<models.ConversationMessageListResponse> {
		return this.listMessages(conversationId, options);
	}

	async searchMessages(
		conversationId: string,
		options: { q: string; limit?: number },
	): Promise<models.ConversationMessageSearchResponse> {
		return this._client._request(
			"GET",
			`/api/v1/conversations/${conversationId}/messages/search`,
			{
				params: options,
				responseParser: models.parseConversationMessageSearchResponse,
			},
		);
	}

	async search_messages(
		conversationId: string,
		options: { q: string; limit?: number },
	): Promise<models.ConversationMessageSearchResponse> {
		return this.searchMessages(conversationId, options);
	}

	async clearMessages(
		conversationId: string,
	): Promise<models.ConversationClearResponse> {
		return this._client._request(
			"DELETE",
			`/api/v1/conversations/${conversationId}/messages`,
			{ responseParser: models.parseConversationClearResponse },
		);
	}

	async clear_messages(
		conversationId: string,
	): Promise<models.ConversationClearResponse> {
		return this.clearMessages(conversationId);
	}

	async delete(
		conversationId: string,
	): Promise<models.ConversationDeleteResponse> {
		return this._client._request(
			"DELETE",
			`/api/v1/conversations/${conversationId}`,
			{ responseParser: models.parseConversationDeleteResponse },
		);
	}

	async reply(
		conversationId: string,
		payload: models.ConversationReplyRequest,
	): Promise<models.ConversationReplyResponse> {
		return this._client._request(
			"POST",
			`/api/v1/conversations/${conversationId}/reply`,
			{
				jsonBody: payload,
				responseParser: models.parseConversationReplyResponse,
			},
		);
	}
}
