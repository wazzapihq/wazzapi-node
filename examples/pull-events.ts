import { writeFile, readFile } from "node:fs/promises";
import { WazzapiClient, PullSubscriptionConsumer } from "../src";

const OFFSET_FILE = ".pull-offset";

const offsetStore = {
	async load(): Promise<number | null> {
		try {
			return Number((await readFile(OFFSET_FILE, "utf8")).trim() || "0");
		} catch {
			return null;
		}
	},
	async save(offset: number): Promise<void> {
		await writeFile(OFFSET_FILE, String(offset));
	},
};

const client = new WazzapiClient({ apiKey: "org-management-key" });
const created = await client.pullSubscriptions.create(
	[
		"message.received",
		"message.sent",
		"message.delivered",
		"message.read",
		"message.failed",
		"device.connected",
		"device.disconnected",
		"device.connection_failed",
	],
	"private CRM consumer",
);
const token = created.token; // visible once; store this securely

const consumer = new PullSubscriptionConsumer({
	client,
	subscriptionId: created.id,
	token: token ?? "",
	offsetStore,
	timeout: 50,
	onEvent: async (event) => {
		// Deduplicate by event.event_id in your own store.
		console.log(event.sequence, event.event_id, event.event_type);
	},
});

await consumer.run();
