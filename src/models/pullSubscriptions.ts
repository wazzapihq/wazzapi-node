import { cloneObject, mapArray, type WazzapiModel, withDateFields } from "./base";

export interface PullSubscriptionCreateRequest extends WazzapiModel {
	subscribed_events: string[];
	description?: string | null;
}

export interface PullSubscriptionUpdateRequest extends WazzapiModel {
	subscribed_events?: string[] | null;
	description?: string | null;
	is_active?: boolean | null;
}

export interface PullSkipRequest extends WazzapiModel {
	reason: string;
}

export interface PullSubscriptionResponse extends WazzapiModel {
	id: string;
	subscribed_events: string[];
	is_active: boolean;
	status: string;
	token_prefix: string;
	token?: string | null;
	next_offset: number;
	head_offset: number;
	earliest_offset: number;
	pending_count: number;
	last_poll_at?: Date | null;
	description?: string | null;
	created_at: Date;
	updated_at: Date;
}

export interface PullSubscriptionListResponse extends WazzapiModel {
	subscriptions: PullSubscriptionResponse[];
	total: number;
}

export interface PullTokenResponse extends WazzapiModel {
	id: string;
	token: string;
	token_prefix: string;
}

export interface PullEventEnvelope extends WazzapiModel {
	schema_version: number;
	id: string;
	event_id: string;
	event_type: string;
	timestamp: Date;
	organization_id: string;
	pull_subscription_id: string;
	sequence: number;
	data: Record<string, unknown>;
}

export interface PullEventBatch extends WazzapiModel {
	events: PullEventEnvelope[];
	next_offset: number;
	has_more: boolean;
}

export function parsePullSubscription(
	input: unknown,
): PullSubscriptionResponse {
	return withDateFields<PullSubscriptionResponse>(input, [
		"created_at",
		"updated_at",
		"last_poll_at",
	]);
}

export function parsePullSubscriptionList(
	input: unknown,
): PullSubscriptionListResponse {
	const output = cloneObject<PullSubscriptionListResponse>(input);
	const raw =
		typeof input === "object" && input
			? (input as { subscriptions?: unknown; total?: unknown })
			: {};
	output.subscriptions = mapArray(raw.subscriptions, parsePullSubscription);
	output.total = typeof raw.total === "number" ? raw.total : 0;
	return output;
}

export function parsePullToken(input: unknown): PullTokenResponse {
	return cloneObject<PullTokenResponse>(input);
}

export function parsePullEvent(input: unknown): PullEventEnvelope {
	return withDateFields<PullEventEnvelope>(input, ["timestamp"]);
}

export function parsePullEventBatch(input: unknown): PullEventBatch {
	const output = cloneObject<PullEventBatch>(input);
	const raw =
		typeof input === "object" && input
			? (input as {
					events?: unknown;
					next_offset?: unknown;
					has_more?: unknown;
				})
			: {};
	output.events = mapArray(raw.events, parsePullEvent);
	output.next_offset =
		typeof raw.next_offset === "number" ? raw.next_offset : 0;
	output.has_more = Boolean(raw.has_more);
	return output;
}
