"use client";

import React, { type ReactNode } from "react";

const intToDollars = (i: number) => `$${(i / 100).toFixed(2)}`;

const Trophy = () => (
	<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
		<path d="M6 2h12v2h3v3a4 4 0 0 1-4 4h-.1A6 6 0 0 1 13 13.9V17h3v2H8v-2h3v-3.1A6 6 0 0 1 7.1 11H7a4 4 0 0 1-4-4V4h3V2zm-1 4H4v1a2 2 0 0 0 2 2 6 6 0 0 1-1-3zm14 0v1a6 6 0 0 1-1 3 2 2 0 0 0 2-2V6z" />
	</svg>
);

const PotPill = ({ pot, result }: { pot: number; result?: string }) => {
	const content: ReactNode = result ? (
		<>
			<Trophy />
			<span>{result}</span>
		</>
	) : (
		<>
			<span className="text-xs">POT</span>
			<span className="font-mono text-primary">{intToDollars(pot)}</span>
		</>
	);
	return (
		<div
			className={`inline-flex items-center gap-2 rounded-full bg-surface-container-lowest px-4 py-1${
				result ? " border border-primary text-primary" : ""
			}`}
		>
			{content}
		</div>
	);
};

export default PotPill;
