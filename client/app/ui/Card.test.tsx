import { cleanup, render, screen } from "@testing-library/react";
import Card from "./Card";

afterEach(cleanup);

// [back image, face image]
const images = (card: string) => screen.getAllByAltText<HTMLImageElement>(card);
const flipped = (img: HTMLImageElement) => img.classList.contains("rotate-y-180");

describe("Card", () => {
	it("maps every rank and suit to its own image", () => {
		const suits = { "♣": "C", "♦": "D", "♥": "H", "♠": "S" };
		for (const rank of "23456789TJQKA") {
			for (const [suit, letter] of Object.entries(suits)) {
				const card = rank + suit;
				const view = render(<Card card={card} faceDown={false} rotationY={0} />);
				expect(images(card)[1].getAttribute("src")).toBe(`${rank === "T" ? "10" : rank}${letter}.svg`);
				view.unmount();
			}
		}
	});

	it("uses the back image for an unknown opponent card", () => {
		render(<Card card="Xx" faceDown rotationY={0} />);
		expect(images("Xx").map((i) => i.getAttribute("src"))).toEqual(["back.svg", "back.svg"]);
	});

	it.each([true, false])("puts the right side in front when faceDown is %s", (faceDown) => {
		render(<Card card="A♠" faceDown={faceDown} rotationY={0} />);
		expect(images("A♠").map(flipped)).toEqual([!faceDown, faceDown]);
	});

	it("rotates by rotationY", () => {
		const { container } = render(<Card card="A♠" faceDown rotationY={180} />);
		expect((container.firstChild as HTMLElement).style.transform).toBe("rotateY(180deg)");
	});
});
