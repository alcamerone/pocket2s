"use client";

import React from "react";
import Card from "./ui/Card";
import type { PlayerState, TableState } from "./types";

const TABLE_STATUS_DONE = 2;

const intToDollars = (i: number) => {
	const dollars = i / 100;
	return `$${dollars.toFixed(2)}`;
};

interface Props {
	table: TableState;
	player: PlayerState | null;
	seat: number;
}

const Player = ({ table, player, seat }: Props) => {
	if (!player || !table || !table.Seats || table.Seats.length < seat + 1) {
		return null;
	}
	const isHero = player.ID === table.Seats[seat].ID;
	const cards = isHero
		? player.Cards
		: table.Seats[seat].Cards
		? table.Seats[seat].Cards
		: ["Xx", "Xx"];
	const roundOver = table.Status === TABLE_STATUS_DONE;

	return (
		<div className="h-full w-full relative">
			{table.Seats &&
				table.Seats[table.ActiveIdx].ID === table.Seats[seat].ID && (
					<div
						className="absolute top-0 right-0 text-[36px]"
					>
						*
					</div>
				)}
			<div
				className="player-info mt-1.25 mb-2.5"
			>
				<div className="mb-1.25">
					IN POT: {intToDollars(table.Seats[seat].ChipsInPot)}
				</div>
				<div className="mb-1.25">
					STACK: {intToDollars(table.Seats[seat].Chips)}
				</div>
				<div className="mb-1.25">
					{table.Seats[seat].ID}
				</div>
			</div>
			<div>
				{cards &&
					cards.map((card, i) => {
						return (
							<div
								key={`${player.ID}-card-${i}`}
								className="h-15 w-11.25 inline-block"
							>
								<Card
									card={card}
									faceDown={!isHero && !roundOver}
									rotationY={0}
								/>
							</div>
						);
					})}
			</div>
		</div>
	);
}


export default Player;
