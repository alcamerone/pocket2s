import { cleanup, render, screen } from "@testing-library/react";
import OpenSeat from "./OpenSeat";

afterEach(cleanup);

it("renders an open seat card for an empty seat", () => {
	render(<OpenSeat />);
	screen.getByText("Open Seat");
	expect(document.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
});
