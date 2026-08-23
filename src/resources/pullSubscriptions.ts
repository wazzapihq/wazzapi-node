import { randomUUID } from "node:crypto";

import * as models from "../models";
import { BaseResource } from "./base";

export class PullSubscriptionsResource extends BaseResource {
	async list(options?: {
		limit?: number;
		offset?: number;
	}): Promise<models.PullSubscriptionListResponse> {
		return this._client._request("GET", "/api/v1/pull/subscriptions", {
			params: options,
			responseParser: models.parsePullSubscriptionList,
		});
	}

	async create(
		subscribed_events: string[],
		description?: string | null,
	): Promise<models.PullSubscriptionResponse> {
		return this._client._request("POST", "/api/v1/pull/subscriptions", {
			jsonBody: { subscribed_events, description },
			responseParser: models.parsePullSubscription,
		});
	}

	async get(subscriptionId: string): Promise<models.PullSubscriptionResponse> {
		return this._client._request(
			"GET",
			`/api/v1/pull/subscriptions/${subscriptionId}`,
			{ responseParser: models.parsePullSubscription },
		);
	}

	async update(
		subscriptionId: string,
		payload: models.PullSubscriptionUpdateRequest,
	): Promise<models.PullSubscriptionResponse> {
		return this._client._request(
			"PATCH",
			`/api/v1/pull/subscriptions/${subscriptionId}`,
			{
				jsonBody: payload,
				responseParser: models.parsePullSubscription,
			},
		);
	}

	async rotate_token(
		subscriptionId: string,
	): Promise<models.PullTokenResponse> {
		return this.rotateToken(subscriptionId);
	}

	async rotateToken(
		subscriptionId: string,
	): Promise<models.PullTokenResponse> {
		return this._client._request(
			"POST",
			`/api/v1/pull/subscriptions/${subscriptionId}/token`,
			{ responseParser: models.parsePullToken },
		);
	}

	async delete(subscriptionId: string): Promise<void> {
		await this._client._request(
			"DELETE",
			`/api/v1/pull/subscriptions/${subscriptionId}`,
		);
	}

	async poll(
		subscriptionId: string,
		token: string,
		options?: {
			offset?: number | null;
			limit?: number;
			timeout?: number;
			pollerId?: string | null;
			poller_id?: string | null;
		},
	): Promise<models.PullEventBatch> {
		const timeoutSeconds = options?.timeout ?? 0;
		const pollerId =
			options?.pollerId ?? options?.poller_id ?? randomUUID();
		const authorization = token.toLowerCase().startsWith("bearer ")
			? token
			: `Bearer ${token}`;
		return this._client._request(
			"GET",
			`/api/v1/pull/subscriptions/${subscriptionId}/events`,
			{
				params: {
					offset: options?.offset ?? undefined,
					limit: options?.limit ?? 100,
					timeout: timeoutSeconds,
				},
				headers: {
					Authorization: authorization,
					"X-Wazzapi-Poller-ID": pollerId,
				},
				timeout: timeoutSeconds * 1000 + 10000,
				responseParser: models.parsePullEventBatch,
			},
		);
	}

	async skip(
		subscriptionId: string,
		sequence: number,
		reason: string,
	): Promise<models.PullSubscriptionResponse> {
		return this._client._request(
			"POST",
			`/api/v1/pull/subscriptions/${subscriptionId}/events/${sequence}/skip`,
			{
				jsonBody: { reason },
				responseParser: models.parsePullSubscription,
			},
		);
	}
}
