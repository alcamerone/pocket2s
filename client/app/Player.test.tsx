import { cleanup, render, screen } from "@testing-library/react";
import { makeTable, seat } from "./fixtures";
import Player from "./Player";
import type { TableState } from "./types";

jest.mock("./ui/Card", () => ({
	__esModule: true,
	default: ({ card, faceDown }: { card: string; faceDown: boolean }) => (
		<i data-testid="card">{`${card}:${faceDown ? "down" : "up"}`}</i>
	),
}));

afterEach(cleanup);

const hero = seat("hero", { Cards: ["A♠", "K♠"] });
const cards = () => screen.queryAllByTestId("card").map((c) => c.textContent);
const show = (table: TableState, n: number) => render(<Player table={table} player={hero} seat={n} />);

describe("Player", () => {
	it.each([
		["no player", makeTable(), null, 0],
		["no table", null, hero, 0],
		["no seats", makeTable({ Seats: undefined }), hero, 0],
		["an empty seat", makeTable(), hero, 2],
	])("renders nothing with %s", (_, table, player, n) => {
		const { container } = render(<Player table={table as TableState} player={player} seat={n} />);
		expect(container.innerHTML).toBe("");
	});

	it("shows the hero's own cards face up, with stack, pot and turn marker", () => {
		show(makeTable({ Seats: [seat("hero", { Chips: 1234, ChipsInPot: 50 })] }), 0);
		expect(cards()).toEqual(["A♠:up", "K♠:up"]);
		screen.getByText("STACK: $12.34");
		screen.getByText("IN POT: $0.50");
		screen.getByText("hero");
		screen.getByText("*");
	});

	it("hides an opponent's cards mid-hand and marks no turn for them", () => {
		show(makeTable(), 1);
		expect(cards()).toEqual(["Xx:down", "Xx:down"]);
		expect(screen.queryByText("*")).toBeNull();
	});

	it("reveals an opponent's cards once the hand is done", () => {
		show(makeTable({ Status: 2, Seats: [seat("hero"), seat("opponent", { Cards: ["2♦", "3♦"] })] }), 1);
		expect(cards()).toEqual(["2♦:up", "3♦:up"]);
	});

	it("renders no cards for a hero who holds none", () => {
		render(<Player table={makeTable()} player={seat("hero")} seat={0} />);
		expect(cards()).toEqual([]);
	});
});

describe("Player compact modes", () => {
	it.each(["hero", "opponent"] as const)("shows stack, pot and turn in %s mode", (mode) => {
		const n = mode === "hero" ? 0 : 1;
		render(<Player table={makeTable({ ActiveIdx: n })} player={hero} seat={n} mode={mode} />);
		expect(cards()).toEqual(mode === "hero" ? ["A♠:up", "K♠:up"] : ["Xx:down", "Xx:down"]);
		screen.getByText("STACK: $10.00");
		screen.getByText("IN POT: $0.00");
		screen.getByText(/^\* /);
	});

	it("shows no cards or turn marker for an idle hero without cards", () => {
		render(<Player table={makeTable({ ActiveIdx: 1 })} player={seat("hero")} seat={0} mode="hero" />);
		expect(cards()).toEqual([]);
		expect(screen.queryByText(/^\* /)).toBeNull();
	});
});
