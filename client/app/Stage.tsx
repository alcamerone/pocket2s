"use client";

import { useSyncExternalStore, type ReactNode } from "react";

// Screens narrower than this (Tailwind's `sm` breakpoint) get the stacked portrait layout.
const COMPACT = "(max-width: 639px)";

const subscribeCompact = (notify: () => void) => {
	const query = window.matchMedia(COMPACT);
	query.addEventListener("change", notify);
	return () => query.removeEventListener("change", notify);
};
export const useCompact = () =>
	useSyncExternalStore(subscribeCompact, () => window.matchMedia(COMPACT).matches, () => false);

// The desktop layout is a fixed size: the table (506px with borders and spacing) plus the 80px control bar.
// shortcut: hard-coded, update if the table or bar dimensions change.
const WIDTH = 960;
const HEIGHT = 586;

const subscribeSize = (notify: () => void) => {
	window.addEventListener("resize", notify);
	return () => window.removeEventListener("resize", notify);
};
const getSize = () => `${window.innerWidth} ${window.innerHeight}`;

// Shrinks the desktop layout to fit smaller screens (e.g. a phone held sideways).
// The compact layout is fluid and needs no scaling.
const Stage = ({ children }: { children: ReactNode }) => {
	const compact = useCompact();
	const [w, h] = useSyncExternalStore(subscribeSize, getSize, () => `${WIDTH} ${HEIGHT}`).split(" ").map(Number);
	if (compact) {
		return children;
	}
	const scale = Math.min(1, w / WIDTH, h / HEIGHT);

	return (
		<div className="m-auto" style={{ width: WIDTH * scale, height: HEIGHT * scale }}>
			<div className="origin-top-left" style={{ width: WIDTH, height: HEIGHT, transform: `scale(${scale})` }}>
				{children}
			</div>
		</div>
	);
};

export default Stage;
