import { cleanup, render, screen } from "@testing-library/react";
import { makeTable, seat } from "./fixtures";
import Player from "./Player";
import type { TableState } from "./types";

jest.mock("./ui/Card", () => ({
	__esModule: true,
	default: ({ card, faceDown, highlight }: { card: string; faceDown: boolean; highlight?: boolean }) => (
		<i data-testid="card" data-highlight={String(!!highlight)}>{`${card}:${faceDown ? "down" : "up"}`}</i>
	),
}));

afterEach(cleanup);

const hero = seat("hero", { Cards: ["A♠", "K♠"] });
const cards = () => screen.queryAllByTestId("card").map((c) => c.textContent);
const show = (table: TableState, n: number, mode?: "table" | "hero" | "opponent") =>
	render(<Player table={table} player={hero} seat={n} mode={mode} />);
const badges = () => ["Dealer", "Small blind", "Big blind"].filter((l) => screen.queryByLabelText(l));
// Three seats: dealer on seat 2, small blind on 0, big blind on 1
const threeHanded = () =>
	makeTable({ Seats: [seat("hero"), seat("b"), seat("c")], DealerIdx: 2, SmallBlindIdx: 0, BigBlindIdx: 1 });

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

	it("shows the hero's own cards face up, with name, stack and pot", () => {
		show(makeTable({ Seats: [seat("hero", { Chips: 1234, ChipsInPot: 50 })] }), 0);
		expect(cards()).toEqual(["A♠:up", "K♠:up"]);
		screen.getByText("STACK: $12.34");
		screen.getByText("IN POT: $0.50");
		screen.getByText("hero");
	});

	it("hides an opponent's cards mid-hand", () => {
		show(makeTable(), 1);
		expect(cards()).toEqual(["Xx:down", "Xx:down"]);
	});

	it("reveals an opponent's cards once the hand is done", () => {
		show(makeTable({ Status: 2, Seats: [seat("hero"), seat("opponent", { Cards: ["2♦", "3♦"] })] }), 1);
		expect(cards()).toEqual(["2♦:up", "3♦:up"]);
	});

	it("renders no cards for a hero who holds none", () => {
		render(<Player table={makeTable()} player={seat("hero")} seat={0} />);
		expect(cards()).toEqual([]);
	});

	it("rings only the winning cards, and never a folded seat's", () => {
		const table = makeTable({
			Status: 2,
			Seats: [seat("hero"), seat("winner", { Cards: ["2♦", "3♦"] }), seat("folder", { Cards: [] })],
		});
		const ringed = () => screen.queryAllByTestId("card").map((c) => c.dataset.highlight);
		render(<Player table={table} player={hero} seat={1} winningCards={["3♦"]} />);
		expect(ringed()).toEqual(["false", "true"]);
		cleanup();
		render(<Player table={table} player={seat("hero", { Cards: [] })} seat={2} winningCards={["Xx"]} />);
		expect(ringed()).toEqual(["false", "false"]);
	});
});

describe("Player compact modes", () => {
	it("shows name, stack and pot for the hero", () => {
		show(makeTable(), 0, "hero");
		expect(cards()).toEqual(["A♠:up", "K♠:up"]);
		screen.getByText("hero");
		screen.getByText("STACK: $10.00");
		screen.getByText("IN POT: $0.00");
	});

	it("shows bare stack and POT labels for an opponent", () => {
		show(makeTable(), 1, "opponent");
		expect(cards()).toEqual(["Xx:down", "Xx:down"]);
		screen.getByText("$10.00");
		screen.getByText("POT: $0.00");
	});

	it("uses the larger card size for the hero and the smaller one for opponents", () => {
		const { unmount } = render(<Player table={makeTable()} player={hero} seat={0} mode="hero" />);
		expect(screen.getAllByTestId("card")[0].parentElement?.className).toContain("h-16 w-12");
		unmount();
		render(<Player table={makeTable()} player={hero} seat={1} mode="opponent" />);
		expect(screen.getAllByTestId("card")[0].parentElement?.className).toContain("h-10 w-7.5");
	});

	it("renders no cards for an idle hero without cards", () => {
		render(<Player table={makeTable()} player={seat("hero")} seat={0} mode="hero" />);
		expect(cards()).toEqual([]);
	});
});

describe("Player seat states", () => {
	const frame = (r: ReturnType<typeof render>) => r.container.firstElementChild as HTMLElement;

	it("renders a normal seat with no highlight", () => {
		const r = show(makeTable(), 1);
		expect(frame(r).getAttribute("aria-current")).toBeNull();
		expect(frame(r).className).toContain("border-outline-variant");
		expect(frame(r).className).toContain("bg-surface-container ");
		expect(screen.queryByLabelText("Winner")).toBeNull();
		expect(screen.queryByText("Folded")).toBeNull();
	});

	it("highlights the seat whose turn it is", () => {
		const r = show(makeTable({ ActiveIdx: 0 }), 0);
		expect(frame(r).getAttribute("aria-current")).toBe("true");
		expect(frame(r).className).toContain("border-2 border-primary");
		expect(screen.getByText("STACK: $10.00").className).toContain("text-primary");
	});

	it("shows WIN on the winning seat after a showdown", () => {
		const table = makeTable({
			Status: 2,
			Seats: [seat("hero"), seat("villain", { Cards: ["2♦", "3♦"] })],
			Result: { Winners: [{ ID: "villain" }] },
		});
		const r = show(table, 1);
		expect(frame(r).className).toContain("border-2 border-primary");
		expect(screen.getByLabelText("Winner").textContent).toBe("WIN");
		expect(screen.getByText("STACK: $10.00").className).toContain("text-primary");
	});

	it("uses a trophy instead of WIN on compact opponents", () => {
		const table = makeTable({
			Status: 2,
			Seats: [seat("hero"), seat("villain", { Cards: ["2♦", "3♦"] })],
			Result: { Winners: [{ ID: "villain" }] },
		});
		show(table, 1, "opponent");
		expect(screen.getByLabelText("Winner").tagName.toLowerCase()).toBe("svg");
		expect(screen.queryByText("WIN")).toBeNull();
	});

	it("shows two dimmed backs and a Folded label on a folded opponent", () => {
		const table = makeTable({ Seats: [seat("hero"), seat("villain", { Cards: [] })] });
		const r = show(table, 1);
		expect(cards()).toEqual(["Xx:down", "Xx:down"]);
		expect(screen.getAllByTestId("card")[0].parentElement?.className).toContain("opacity-60 grayscale");
		expect(frame(r).className).toContain("bg-surface-container-low");
		screen.getByText("Folded");
	});

	it("shows two dimmed backs for a folded hero even though they hold cards", () => {
		const table = makeTable({ Seats: [seat("hero", { Cards: [] }), seat("villain")] });
		show(table, 0);
		expect(cards()).toEqual(["Xx:down", "Xx:down"]);
		screen.getByText("Folded");
	});
});

describe("Player side seats", () => {
	const side = (table: TableState, n: number, p = hero) => render(<Player table={table} player={p} seat={n} mode="side" />);

	it("omits hidden and folded cards", () => {
		side(makeTable(), 1);
		expect(cards()).toEqual([]);
		cleanup();
		side(makeTable({ Seats: [seat("hero"), seat("villain", { Cards: [] })] }), 1);
		expect(cards()).toEqual([]);
	});

	it("shows face-up cards: the hero's own, and an opponent's at showdown", () => {
		side(makeTable(), 0);
		expect(cards()).toEqual(["A♠:up", "K♠:up"]);
		cleanup();
		side(makeTable({ Status: 2, Seats: [seat("hero"), seat("villain", { Cards: ["2♦", "3♦"] })] }), 1);
		expect(cards()).toEqual(["2♦:up", "3♦:up"]);
	});
});

describe("Player badges", () => {
	it("shows D and SB together on the dealer seat in a two-player game", () => {
		show(makeTable(), 0);
		expect(badges()).toEqual(["Dealer", "Small blind"]);
	});

	it("shows BB on the big blind seat of a two-player game", () => {
		show(makeTable(), 1);
		expect(badges()).toEqual(["Big blind"]);
	});

	it("shows D alone on the dealer seat with three players", () => {
		show(threeHanded(), 2);
		expect(badges()).toEqual(["Dealer"]);
	});

	it("shows SB alone on the small blind seat with three players", () => {
		show(threeHanded(), 0);
		expect(badges()).toEqual(["Small blind"]);
	});

	it("shows BB alone on the big blind seat with three players", () => {
		show(threeHanded(), 1);
		expect(badges()).toEqual(["Big blind"]);
	});

	it("shows only the dealer badge when the dealer is not also a blind", () => {
		const table = makeTable({ Seats: [seat("hero"), seat("b"), seat("c")], DealerIdx: 0, SmallBlindIdx: 1, BigBlindIdx: 2 });
		show(table, 0);
		expect(badges()).toEqual(["Dealer"]);
	});
});
