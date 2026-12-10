// Run with: node --test
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const vm = require("node:vm");

test("create room sends cents (including a zero ante) and reports failures", async () => {
	const handlers = {};
	const error = {};
	let body, reply, opened;
	vm.runInNewContext(fs.readFileSync(`${__dirname}/main.js`, "utf8"), {
		config: { appUrl: "app", apiUrl: "api" },
		console: { log() {} },
		window: { location: { assign: (url) => opened = url } },
		document: {
			getElementById: (id) => id === "create-error" ? error : { addEventListener: (_, fn) => handlers[id] = fn }
		},
		fetch: async (_, opts) => { body = opts.body; return reply(); }
	});
	const values = { room: "r", player: "p", buyIn: "20.00", bigBlind: "0.29", smallBlind: "0.10", ante: "0" };
	const elements = Object.fromEntries(Object.entries(values).map(([k, value]) => [k, { value }]));
	const submit = () => handlers["create-form"]({ preventDefault() {}, target: { elements } });

	reply = () => ({ ok: true });
	await submit();
	assert.deepStrictEqual(JSON.parse(body), { BuyIn: 2000, BigBlind: 29, SmallBlind: 10, Ante: 0 });
	assert.strictEqual(error.textContent, "");
	assert.strictEqual(opened, "app/r/p");

	reply = () => ({ ok: false, status: 409 });
	await submit();
	assert.match(error.textContent, /taken/);

	reply = () => { throw new Error("offline"); };
	await submit();
	assert.match(error.textContent, /went wrong/);
});
