"use client";

import React from "react";

const OpenSeat = () => (
	<div className="flex h-full w-full flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-outline-variant bg-surface-container-low text-sm text-on-surface-variant">
		<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
			<path d="M6 2h12v9h2v6h-2v5h-2v-5H8v5H6v-5H4V11h2V2zm2 2v7h8V4H8z" />
		</svg>
		<span>Open Seat</span>
	</div>
);

export default OpenSeat;
