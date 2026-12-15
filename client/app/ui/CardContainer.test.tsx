import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import CardContainer from "./CardContainer";

// expose the animation target instead of animating
jest.mock("motion/react", () => ({
	motion: {
		div: ({ animate, style, children }: { animate: object; style: { zIndex: number }; children: ReactNode }) => (
			<div data-testid="motion" data-to={JSON.stringify(animate)} data-z={style.zIndex}>
				{children}
			</div>
		),
	},
}));
jest.mock("./Card", () => ({
	__esModule: true,
	default: ({ card, rotationY, highlight }: { card: string; rotationY: number; highlight?: boolean }) => (
		<i data-testid="card" data-highlight={String(!!highlight)}>{`${card} ${rotationY}`}</i>
	),
}));

beforeEach(() => void jest.useFakeTimers());
afterEach(() => {
	cleanup();
	jest.useRealTimers();
});

const container = (board: string[], flipOnHover = false, extra: { step?: number; hideStack?: boolean } = {}) => (
	<CardContainer
		card={{ rank: "A", suit: "♠" }}
		board={board}
		index={3}
		size={100}
		{...extra}
		boardXoffset={80}
		boardYoffset={30}
		flipOnHover={flipOnHover}
		mapXYZ={(i) => ({ x: i, y: i, z: i })}
		faceDown
	/>
);
const target = () => JSON.parse(screen.getByTestId("motion").dataset.to!);
const z = () => screen.getByTestId("motion").dataset.z;
const card = () => screen.getByTestId("card").textContent;
const tick = (ms: number) => act(() => void jest.advanceTimersByTime(ms));
const hover = () => {
	const outer = screen.getByTestId("motion").parentElement!;
	fireEvent.mouseEnter(outer);
};
const unhover = () => fireEvent.mouseLeave(screen.getByTestId("motion").parentElement!);

describe("CardContainer", () => {
	it("stays unflipped where mapXYZ puts it while off the board", () => {
		render(container(["K♠"]));
		tick(1000);
		expect(target()).toEqual({ x: 3, y: 3 });
		expect(z()).toBe("1");
		expect(card()).toBe("A♠ 0");
	});

	it("moves to its board slot and flips after a delay", () => {
		render(container(["K♠", "A♠"]));
		expect(target()).toEqual({ x: 180, y: 30 });
		expect(z()).toBe("2");
		tick(524);
		expect(card()).toBe("A♠ 0");
		tick(1);
		expect(card()).toBe("A♠ 180");
	});

	it("unflips and returns when it leaves the board", () => {
		const view = render(container(["A♠"]));
		tick(1000);
		view.rerender(container([]));
		expect(card()).toBe("A♠ 0");
		expect(target()).toEqual({ x: 3, y: 3 });
	});

	it("flips a board card on hover and back again", () => {
		render(container(["A♠"], true));
		tick(1000);
		hover();
		expect(card()).toBe("A♠ 0");
		unhover();
		expect(card()).toBe("A♠ 180");
	});

	it("rings a board card only when it is a winning card", () => {
		render(container(["A♠"]));
		expect(screen.getByTestId("card").dataset.highlight).toBe("false");
		cleanup();
		render(<CardContainer card={{ rank: "A", suit: "♠" }} board={["A♠"]} index={3} size={100} boardXoffset={80} boardYoffset={30} flipOnHover={false} mapXYZ={(i) => ({ x: i, y: i, z: i })} faceDown winningCards={["A♠"]} />);
		expect(screen.getByTestId("card").dataset.highlight).toBe("true");
	});

	it("never rings an off-board card, even a winning one", () => {
		render(<CardContainer card={{ rank: "A", suit: "♠" }} board={[]} index={3} size={100} boardXoffset={80} boardYoffset={30} flipOnHover={false} mapXYZ={(i) => ({ x: i, y: i, z: i })} faceDown winningCards={["A♠"]} />);
		expect(screen.getByTestId("card").dataset.highlight).toBe("false");
	});

	it("spaces board slots by step", () => {
		render(container(["K♠", "A♠"], false, { step: 40 }));
		expect(target()).toEqual({ x: 80 + 40, y: 30 });
	});

	it("defaults the slot spacing to size", () => {
		render(container(["K♠", "A♠"]));
		expect(target()).toEqual({ x: 80 + 100, y: 30 });
	});

	it("renders nothing off the board when hideStack is set", () => {
		const view = render(container([], false, { hideStack: true }));
		expect(screen.queryByTestId("motion")).toBeNull();
		view.rerender(container(["A♠"], false, { hideStack: true }));
		expect(screen.getByTestId("motion")).toBeTruthy();
	});

	it.each([
		["off the board", [], true],
		["with flipOnHover off", ["A♠"], false],
	])("ignores hover %s", (_, board, flipOnHover) => {
		render(container(board, flipOnHover));
		tick(1000);
		const before = card();
		hover();
		expect(card()).toBe(before);
		unhover();
		expect(card()).toBe(before);
	});
});
