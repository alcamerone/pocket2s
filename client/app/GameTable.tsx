"use client";

import React, { type ReactNode } from "react";
import Player from "./Player";
import OpenSeat from "./OpenSeat";
import ControlBar from "./ControlBar";
import RoomHeader from "./RoomHeader";
import Deck from "./ui/Deck";
import Stage, { useCompact } from "./Stage";
import PotPill from "./PotPill";
import type useGameSocket from "./useGameSocket";

type Props = { tableId: string; playerId: string } & ReturnType<typeof useGameSocket>;

const GameTable = ({ tableId, playerId, error, conn, connected, connectionCount, table, player, result, winningCards }: Props) => {
	const compact = useCompact();
	const shell = (content: ReactNode, dock: ReactNode = null) => (
		<div className="flex h-dvh flex-col">
			<RoomHeader roomId={tableId} />
			<main className={compact ? "min-h-0 flex-1 overflow-y-auto" : "flex min-h-0 flex-1 items-center justify-center"}>
				{content}
			</main>
			{dock}
		</div>
	);

	const status = (content: ReactNode) => (
		<div className="m-auto flex max-w-xl flex-col items-center gap-3 px-6 text-center max-sm:py-10">{content}</div>
	);
	if (error) {
		return shell(
			status(
				<>
					<h2 className="font-display text-3xl text-error">Sorry, there was an error:</h2>
					<p className="font-sans text-on-surface-variant">{error} Retrying...</p>
				</>
			)
		);
	}
	if (!connected || !conn) {
		return shell(
			status(<p className="font-display text-3xl text-on-surface">Please wait, connecting to Pocket2s server...</p>)
		);
	}
	const controlBar = (
		<ControlBar
			key={connectionCount}
			connected={connected}
			tableId={tableId}
			table={table}
			playerId={playerId}
			player={player}
			conn={conn}
		/>
	);
	if (!table) {
		return shell(
			status(<p className="font-display text-3xl text-on-surface">Waiting for other players...</p>),
			controlBar
		);
	}
	if (compact) {
		// Portrait: opponents on top, the board in the middle, you and the controls at the bottom
		const heroSeat = table.Seats.findIndex((seat) => seat.ID === player?.ID);
		// Clockwise from the player after the hero; a spectator (heroSeat -1) starts at seat 0
		const n = table.Seats.length;
		const opponents = table.Seats.map((_, k) => (heroSeat + 1 + k) % n).filter((i) => i !== heroSeat);
		return shell(
			<div className="flex min-h-full flex-col">
				<div className="flex flex-wrap gap-1 p-1">
					{opponents.map((i) => (
						<div key={i} className="min-w-40 flex-1">
							<Player table={table} seat={i} player={player} mode="opponent" winningCards={winningCards} />
						</div>
					))}
				</div>
				<div className="flex flex-1 items-center p-1">
					<div className="w-full rounded-xl bg-felt-rail p-1">
						<div className="flex flex-col items-center gap-2 rounded-lg bg-felt py-3">
							{/* While playing the pot sits above the cards; once there is a result the banner sits below */}
							{!result && <PotPill pot={table.Pot} result={result} />}
							<div className="deck-container relative h-16 w-64">
								<Deck board={table.Cards ? table.Cards : []} winningCards={winningCards} boardXoffset={0} boardYoffset={0} size={64} step={52} hideStack />
							</div>
							{result && <PotPill pot={table.Pot} result={result} />}
						</div>
					</div>
				</div>
				{heroSeat >= 0 && (
					<div className="sticky bottom-0 bg-surface p-1">
						<Player table={table} seat={heroSeat} player={player} mode="hero" winningCards={winningCards} />
					</div>
				)}
			</div>,
			controlBar
		);
	}
	// Empty seats show an open seat card. Side seats (3 and 7) stack their contents vertically.
	const seat = (i: number, side = false) => (
		<div data-testid={`seat-${i}`} className="h-full min-w-0">
			{table.Seats[i] ? <Player table={table} seat={i} player={player} mode={side ? "side" : "table"} winningCards={winningCards} /> : <OpenSeat />}
		</div>
	);
	// Eight seats, numbered clockwise from top left so that play moves around the table.
	// 12 columns, 1200 x 540; the felt fills the middle 8 columns.
	return shell(
		<Stage>
			<div className="grid h-135 w-300 grid-cols-12 grid-rows-[1fr_auto_1fr] gap-4">
				<div className="col-span-10 col-start-2 row-start-1 grid grid-cols-3 gap-4">
					{seat(0)}
					{seat(1)}
					{seat(2)}
				</div>
				<div className="col-span-2 col-start-1 row-start-2">{seat(7, true)}</div>
				<div className="col-span-8 col-start-3 row-start-2 rounded-full bg-felt-rail p-4">
					<div className="flex flex-col items-center justify-center gap-6 rounded-full bg-felt py-8">
						<div className="deck-container relative h-24 w-132">
							<Deck
								board={table.Cards ? table.Cards : []}
								winningCards={winningCards}
								boardXoffset={104}
								boardYoffset={0}
								size={96}
								step={88}
							/>
						</div>
						<PotPill pot={table.Pot} result={result} />
					</div>
				</div>
				<div className="col-span-2 col-start-11 row-start-2">{seat(3, true)}</div>
				<div className="col-span-10 col-start-2 row-start-3 grid grid-cols-3 gap-4">
					{seat(6)}
					{seat(5)}
					{seat(4)}
				</div>
			</div>
		</Stage>,
		controlBar
	);
}

export default GameTable;
