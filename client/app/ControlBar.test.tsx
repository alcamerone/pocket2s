import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ControlBar from "./ControlBar";
import { makeTable, seat } from "./fixtures";
import type { PlayerState, TableState } from "./types";

afterEach(cleanup);

const send = jest.fn();
const conn = { send } as unknown as WebSocket;
const sent = () => send.mock.calls.map(([m]) => JSON.parse(m));
afterEach(() => send.mockClear());

const bar = (table: TableState | null, player: PlayerState | null = seat("hero"), connected = true) => (
	<ControlBar tableId="t1" playerId="hero" table={table} player={player} connected={connected} conn={conn} />
);
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });

// renders the bar and gets past the READY prompt
const playing = (table = makeTable(), player = seat("hero")) => {
	const view = render(bar(table, player));
	click("READY");
	send.mockClear();
	return view;
};

describe("ControlBar before play", () => {
	it("renders nothing when disconnected or without a player", () => {
		expect(render(bar(makeTable(), seat("hero"), false)).container.innerHTML).toBe("");
		expect(render(bar(makeTable(), null)).container.innerHTML).toBe("");
	});

	it("sends ready, then waits while there is no table", () => {
		render(bar(null));
		click("READY");
		expect(sent()).toEqual([{ Type: 2, PlayerId: "hero", RoomId: "t1" }]);
		screen.getByText("Waiting for other players...");
	});

	it.each([
		["with nothing in the pot", makeTable(), 0],
		["once the hand is done", makeTable({ Status: 2 }), 50],
	])("offers a buy-in to a broke player %s", (_, table, ChipsInPot) => {
		render(bar(table, seat("hero", { Chips: 0, ChipsInPot })));
		click("BUY IN ($50.00)");
		expect(sent()).toEqual([{ Type: 4, PlayerId: "hero", RoomId: "t1" }]);
		expect(screen.queryByRole("button", { name: /BUY IN/ })).toBeNull();
	});

	it("does not offer a buy-in to an all-in player mid-hand", () => {
		render(bar(makeTable(), seat("hero", { Chips: 0, ChipsInPot: 50 })));
		button("READY");
	});

	it("asks for ready again each time a hand finishes", () => {
		const view = playing();
		view.rerender(bar(makeTable({ Status: 2 })));
		click("READY");
		screen.getByText("Waiting for other players...");
		view.rerender(bar(makeTable()));
		button("FOLD");
	});
});

describe("ControlBar actions", () => {
	it("disables every action out of turn", () => {
		playing(makeTable({ ActiveIdx: 1 }));
		for (const name of ["FOLD", "CHECK", "BET", "ALL IN"]) {
			expect(button(name).disabled).toBe(true);
		}
	});

	it("disables raise, but not all-in, when the player owes more than their stack", () => {
		playing(makeTable({ Owed: 2000 }));
		expect(button("RAISE").disabled).toBe(true);
		expect(button("ALL IN").disabled).toBe(false);
		expect(button("CALL").disabled).toBe(false);
	});

	it.each([
		["FOLD", 0, 0],
		["CHECK", 0, 1],
		["CALL", 100, 2],
		["ALL IN", 0, 5],
		["ALL IN", 1000, 5],
		["ALL IN", 2000, 2],
	])("sends %s when owing %i", (name, Owed, Type) => {
		playing(makeTable({ Owed }));
		click(name);
		expect(sent()).toEqual([{ Type: 6, PlayerId: "hero", RoomId: "t1", Action: { Type } }]);
	});

	it.each([
		["BET", 0, 3],
		["RAISE", 100, 4],
	])("sends %s with the slider amount, never below the big blind", (name, Owed, Type) => {
		playing(makeTable({ Owed }));
		screen.getByDisplayValue("$1.00");
		click(name);
		expect(sent()[0].Action).toEqual({ Type, Chips: 100 });

		fireEvent.change(screen.getByRole("slider"), { target: { value: "300" } });
		screen.getByDisplayValue("$3.00");
		click(name);
		expect(sent()[1].Action).toEqual({ Type, Chips: 300 });
		// resets to the big blind afterwards
		screen.getByDisplayValue("$1.00");
	});
});
