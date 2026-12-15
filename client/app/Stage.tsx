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

// The desktop table is a fixed size. It is scaled to fit; the header and control bar take CHROME px of height.
// shortcut: hard-coded, update if the table or bar dimensions change.
const WIDTH = 1200;
const HEIGHT = 540;
const CHROME = 120;

const subscribeSize = (notify: () => void) => {
	window.addEventListener("resize", notify);
	return () => window.removeEventListener("resize", notify);
};
const getSize = () => `${window.innerWidth} ${window.innerHeight}`;

// Shrinks the desktop table to fit smaller screens (e.g. a phone held sideways).
// The compact layout is fluid and needs no scaling.
const Stage = ({ children }: { children: ReactNode }) => {
	const compact = useCompact();
	const [w, h] = useSyncExternalStore(subscribeSize, getSize, () => `${WIDTH} ${HEIGHT}`).split(" ").map(Number);
	if (compact) {
		return children;
	}
	const scale = Math.min(1, w / WIDTH, Math.max(1, h - CHROME) / HEIGHT);

	return (
		<div className="m-auto" style={{ width: WIDTH * scale, height: HEIGHT * scale }}>
			<div className="origin-top-left" style={{ width: WIDTH, height: HEIGHT, transform: `scale(${scale})` }}>
				{children}
			</div>
		</div>
	);
};

export default Stage;
