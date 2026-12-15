"use client";

import React from "react";
import Card from "./ui/Card";
import type { PlayerState, TableState } from "./types";

const TABLE_STATUS_DONE = 2;

const intToDollars = (i: number) => {
	const dollars = i / 100;
	return `$${dollars.toFixed(2)}`;
};

const Trophy = () => (
	<svg role="img" aria-label="Winner" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" className="shrink-0 text-primary">
		<path d="M7 4h10v5a5 5 0 0 1-10 0V4zM4 5h2v2a3 3 0 0 0 2 2.8A5 5 0 0 1 4 5zm14 0h2a5 5 0 0 1-4 4.8A3 3 0 0 0 18 7V5zM10.5 15h3v3h3v2h-9v-2h3v-3z" />
	</svg>
);

interface Props {
	table: TableState;
	player: PlayerState | null;
	seat: number;
	// "table" is the desktop seat; "side" is a desktop side seat (stacked); "hero" and "opponent" are the compact (portrait) rows
	mode?: "table" | "side" | "hero" | "opponent";
	// Cards in the winning five; ringed only when the seat has not folded
	winningCards?: string[];
}

const Player = ({ table, player, seat, mode = "table", winningCards = [] }: Props) => {
	if (!player || !table || !table.Seats || table.Seats.length < seat + 1) {
		return null;
	}
	const seatState = table.Seats[seat];
	const isHero = player.ID === seatState.ID;
	const roundOver = table.Status === TABLE_STATUS_DONE;
	// A folded seat has Cards = [] (null means not dealt). It always shows two backs, the hero included.
	const folded = Array.isArray(seatState.Cards) && seatState.Cards.length === 0;
	const winner = roundOver && (table.Result?.Winners ?? []).some((w) => w.ID === seatState.ID);
	const turn = !roundOver && seat === table.ActiveIdx;
	const highlight = winner || turn;
	const back = ["Xx", "Xx"];
	const cards = folded ? back : isHero ? player.Cards : seatState.Cards ?? back;
	const faceUp = (isHero || roundOver) && !!cards?.length && !cards.includes("Xx");
	const small = mode === "opponent";
	const badges = [
		{ on: seat === table.DealerIdx, label: "D", name: "Dealer", cls: "bg-primary-container text-on-primary-container" },
		{ on: seat === table.SmallBlindIdx, label: "SB", name: "Small blind", cls: "bg-secondary text-on-secondary" },
		{ on: seat === table.BigBlindIdx, label: "BB", name: "Big blind", cls: "bg-tertiary text-on-tertiary" },
	].filter((b) => b.on);

	const info = (
		<div className="min-w-0 flex-1">
			<div className="flex items-center gap-1">
				<span className="truncate text-lg font-semibold">{seatState.ID}</span>
				{badges.map((b) => (
					<span
						key={b.label}
						aria-label={b.name}
						className={`shrink-0 rounded-full px-1.5 text-xs font-semibold ${b.cls}`}
					>
						{b.label}
					</span>
				))}
				{folded && <span className="shrink-0 text-xs">Folded</span>}
				{winner &&
					(small ? (
						<Trophy />
					) : (
						<span
							aria-label="Winner"
							className="shrink-0 rounded-full bg-primary px-1.5 text-xs font-semibold text-on-primary"
						>
							WIN
						</span>
					))}
			</div>
			<div className={highlight ? "text-primary" : undefined}>
				{small ? intToDollars(seatState.Chips) : `STACK: ${intToDollars(seatState.Chips)}`}
			</div>
			<div>{small ? `POT: ${intToDollars(seatState.ChipsInPot)}` : `IN POT: ${intToDollars(seatState.ChipsInPot)}`}</div>
		</div>
	);

	const cardSize = small ? "h-10 w-7.5" : "h-16 w-12";
	const cardEls = (
		<div className={`flex shrink-0 ${small ? "gap-1" : "gap-2"}`}>
			{cards &&
				cards.map((card, i) => (
					<div
						key={`${player.ID}-card-${i}`}
						className={`inline-block ${cardSize} ${folded ? "opacity-60 grayscale" : ""}`}
					>
						<Card
							card={card}
							faceDown={folded || (!isHero && !roundOver)}
							rotationY={0}
							highlight={!folded && winningCards.includes(card)}
						/>
					</div>
				))}
		</div>
	);

	const frame = highlight ? "border-2 border-primary" : "border border-outline-variant";
	const surface = folded ? "bg-surface-container-low text-on-surface-variant" : "bg-surface-container";

	return (
		<div
			aria-current={turn ? "true" : undefined}
			className={`flex h-full w-full gap-2 rounded-2xl ${frame} ${surface} p-2 text-left ${
				small ? "text-xs" : "text-sm"
			} ${mode === "side" ? "flex-col justify-center" : "items-center"}`}
		>
			{mode === "table" || mode === "side" ? (
				<>
					{info}
					{/* Side seats are narrow: they show cards only once those are face up */}
					{(mode === "table" || faceUp) && cardEls}
				</>
			) : (
				<>
					{cardEls}
					{info}
				</>
			)}
		</div>
	);
};

export default Player;
