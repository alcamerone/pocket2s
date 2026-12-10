import { cleanup, render } from "@testing-library/react";
import Deck from "./Deck";

const mockCardContainer = jest.fn<null, [Record<string, unknown>]>(() => null);
jest.mock("./CardContainer", () => ({ __esModule: true, default: (props: Record<string, unknown>) => mockCardContainer(props) }));

afterEach(() => {
	cleanup();
	mockCardContainer.mockClear();
});

const props = () => mockCardContainer.mock.calls.map(([p]) => p);

describe("Deck", () => {
	it("renders 52 distinct face-down cards with default layout", () => {
		render(<Deck />);
		const cards = props().map((p) => p.card as { rank: string; suit: string });
		expect(new Set(cards.map((c) => c.rank + c.suit)).size).toBe(52);
		expect(props()[0]).toMatchObject({
			board: [],
			size: 200,
			boardXoffset: 475,
			boardYoffset: 300,
			flipOnHover: false,
			faceDown: true,
		});
	});

	it("passes its layout through and stacks cards by index", () => {
		const layout = { board: ["A♠"], size: 60, boardXoffset: 80, boardYoffset: 30, flipOnHover: true };
		render(<Deck {...layout} />);
		expect(props()[10]).toMatchObject({ ...layout, index: 10 });
		const mapXYZ = props()[10].mapXYZ as (i: number) => object;
		expect(mapXYZ(10)).toEqual({ x: 1, y: 1, z: 10 });
	});
});
