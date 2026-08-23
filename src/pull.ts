import { randomUUID } from "node:crypto";

import { WazzapiAPIError } from "./errors";
import type { WazzapiClient } from "./client";
import type { PullEventEnvelope } from "./models/pullSubscriptions";

export interface OffsetStore {
	load(): Promise<number | null> | number | null;
	save(offset: number): Promise<void> | void;
}

export class WazzapiCursorExpiredError extends WazzapiAPIError {
	constructor(error: WazzapiAPIError) {
		super(error.statusCode, error.message, {
			details: error.details,
			responseText: error.responseText,
		});
		this.name = "WazzapiCursorExpiredError";
	}
}

export class WazzapiPollerConflictError extends WazzapiAPIError {
	constructor(error: WazzapiAPIError) {
		super(error.statusCode, error.message, {
			details: error.details,
			responseText: error.responseText,
		});
		this.name = "WazzapiPollerConflictError";
	}
}

export class PullSubscriptionConsumer {
	private readonly pollerId: string;

	constructor(
		private readonly options: {
			client: WazzapiClient;
			subscriptionId: string;
			token: string;
			offsetStore: OffsetStore;
			onEvent: (event: PullEventEnvelope) => Promise<void> | void;
			timeout?: number;
			limit?: number;
			pollerId?: string;
		},
	) {
		this.pollerId = options.pollerId ?? randomUUID();
	}

	async consumeOnce(): Promise<number | null> {
		const offset = await this.options.offsetStore.load();
		try {
			const batch = await this.options.client.pullSubscriptions.poll(
				this.options.subscriptionId,
				this.options.token,
				{
					offset,
					limit: this.options.limit ?? 100,
					timeout: this.options.timeout ?? 50,
					pollerId: this.pollerId,
				},
			);
			for (const event of batch.events) {
				await this.options.onEvent(event);
			}
			await this.options.offsetStore.save(batch.next_offset);
			return batch.next_offset;
		} catch (error) {
			if (error instanceof WazzapiAPIError) {
				const details =
					error.details && typeof error.details === "object"
						? (error.details as { code?: string })
						: {};
				if (details.code === "cursor_expired") {
					throw new WazzapiCursorExpiredError(error);
				}
				if (details.code === "poller_conflict") {
					throw new WazzapiPollerConflictError(error);
				}
			}
			throw error;
		}
	}

	async run(signal?: AbortSignal): Promise<void> {
		while (!signal?.aborted) {
			try {
				await this.consumeOnce();
			} catch (error) {
				if (error instanceof WazzapiCursorExpiredError) {
					throw error;
				}
				if (error instanceof WazzapiPollerConflictError) {
					await delay(2000, signal);
					continue;
				}
				if (error instanceof WazzapiAPIError && error.statusCode === 429) {
					await delay(1000, signal);
					continue;
				}
				throw error;
			}
		}
	}
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(resolve, ms);
		signal?.addEventListener(
			"abort",
			() => {
				clearTimeout(timer);
				reject(signal.reason ?? new Error("aborted"));
			},
			{ once: true },
		);
	});
}
