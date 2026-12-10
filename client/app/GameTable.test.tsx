import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { makeTable, seat } from "./fixtures";
import GameTable from "./GameTable";

jest.mock("./ui/Deck", () => ({
	__esModule: true,
	default: ({ board }: { board: string[] }) => <i data-testid="board">{board.join(" ")}</i>,
}));

class FakeSocket {
	static all: FakeSocket[] = [];
	send = jest.fn();
	close = jest.fn();
	onopen?: () => void;
	onmessage?: (e: { data: string }) => void;
	onerror?: (e: unknown) => void;
	onclose?: () => void;
	constructor(public url: string) {
		FakeSocket.all.push(this);
	}
}

const socket = () => FakeSocket.all.at(-1)!;
const sentTypes = () => socket().send.mock.calls.map(([m]) => JSON.parse(m).Type);
const receive = (msg: object | string) =>
	act(() => socket().onmessage!({ data: typeof msg === "string" ? msg : JSON.stringify(msg) }));
const hello = (TableState: object | null = null) =>
	receive({ Type: 1, TableState, PlayerState: seat("hero") });
const tick = (ms: number) => act(() => void jest.advanceTimersByTime(ms));

const mount = () => {
	const view = render(<GameTable tableId="t1" playerId="hero" />);
	act(() => socket().onopen!());
	return view;
};

const RealWebSocket = global.WebSocket;

// jsdom has no matchMedia
let compact = false;

beforeEach(() => {
	compact = false;
	window.matchMedia = () =>
		({ matches: compact, addEventListener: () => {}, removeEventListener: () => {} }) as unknown as MediaQueryList;
	FakeSocket.all = [];
	jest.useFakeTimers();
	global.WebSocket = FakeSocket as unknown as typeof WebSocket;
	jest.spyOn(console, "log").mockImplementation(() => {});
});
afterEach(() => {
	cleanup();
	jest.useRealTimers();
	global.WebSocket = RealWebSocket;
	jest.restoreAllMocks();
});

describe("GameTable connection", () => {
	it("connects, says hello and pings while open", () => {
		mount();
		expect(socket().url).toBe("ws://localhost:2222?roomId=t1&playerId=hero");
		screen.getByText(/connecting to Pocket2s server/);
		expect(sentTypes()).toEqual([1]);
		tick(4 * 60 * 1000);
		expect(sentTypes()).toEqual([1, 10]);
	});

	it("shows errors until a reconnect succeeds", () => {
		mount();
		act(() => socket().onerror!("boom"));
		screen.getByText(/Sorry, there was an error/);
		act(() => socket().onclose!());
		tick(2000);
		expect(FakeSocket.all).toHaveLength(2);
		act(() => socket().onopen!());
		expect(screen.queryByText(/Sorry/)).toBeNull();
	});

	it("stops pinging on close and asks for ready again after reconnecting", () => {
		mount();
		hello();
		fireEvent.click(screen.getByRole("button", { name: "READY" }));
		const first = socket();
		act(() => first.onclose!());
		screen.getByText(/connecting to Pocket2s server/);
		tick(4 * 60 * 1000);
		expect(first.send).toHaveBeenCalledTimes(2); // hello and ready, no ping
		hello();
		screen.getByRole("button", { name: "READY" });
	});

	it("closes on unmount and does not reconnect", () => {
		const view = mount();
		const ws = socket();
		view.unmount();
		expect(ws.close).toHaveBeenCalled();
		ws.onclose!();
		tick(10 * 60 * 1000);
		expect(FakeSocket.all).toHaveLength(1);
		expect(ws.send).toHaveBeenCalledTimes(1);
	});
});

describe("GameTable messages", () => {
	it.each([null, {}, { Seats: [] }])("waits for players when hello has table %j", (table) => {
		mount();
		hello(table);
		screen.getByText("Waiting for other players...");
		expect(screen.queryByRole("table")).toBeNull();
	});

	it("renders a game in progress from hello", () => {
		mount();
		hello(makeTable());
		screen.getByRole("table");
		screen.getByText("POT: $2.50");
		screen.getByText("villain");
		expect(screen.getByTestId("board").textContent).toBe("");
	});

	it.each([5, 7])("updates table, board and result from message type %i", (Type) => {
		mount();
		hello();
		receive({
			Type,
			TableState: makeTable({ Cards: ["A♠", "K♠"] }),
			PlayerState: seat("hero"),
			Result: "hero wins",
		});
		screen.getByText("hero wins");
		expect(screen.getByTestId("board").textContent).toBe("A♠ K♠");
	});

	it("ignores notifications, unknown types and unparseable messages", () => {
		mount();
		hello(makeTable());
		const before = document.body.innerHTML;
		for (const Type of [6, 8, 9]) receive({ Type });
		receive({ Type: 99 });
		receive("not json");
		expect(document.body.innerHTML).toBe(before);
		expect(console.log).toHaveBeenCalledWith("Received unrecognised message type", 99);
		expect(console.log).toHaveBeenCalledWith(expect.stringContaining("Error parsing message not json"));
	});
});

describe("GameTable compact layout", () => {
	it.each([
		["a seated hero below the opponents", seat("hero"), ["villain", "hero"]],
		["only opponents when the player has no seat", seat("watcher"), ["hero", "villain"]],
	])("shows %s", (_, PlayerState, order) => {
		compact = true;
		mount();
		hello();
		receive({ Type: 5, TableState: makeTable(), PlayerState });
		expect(screen.queryByRole("table")).toBeNull();
		expect(screen.getAllByText(/hero|villain/).map((e) => e.textContent?.replace("* ", ""))).toEqual(order);
		screen.getByText("POT: $2.50");
		expect(screen.getByTestId("board").textContent).toBe("");
	});

	it("shows the board and result", () => {
		compact = true;
		mount();
		hello();
		receive({ Type: 5, TableState: makeTable({ Cards: ["A♠"] }), PlayerState: seat("hero"), Result: "hero wins" });
		screen.getByText("hero wins");
		expect(screen.getByTestId("board").textContent).toBe("A♠");
	});
});
