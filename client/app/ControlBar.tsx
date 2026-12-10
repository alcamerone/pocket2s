"use client";

import React, { useState } from "react";
import type { PlayerState, TableState } from "./types";

const TABLE_STATE_UNDEFINED = -1;
const TABLE_STATUS_DONE = 2;

const MSG_TYPE_READY = 2;
const MSG_TYPE_BUY_IN = 4;
const MSG_TYPE_PLAYER_ACTION = 6;

const ACTION_FOLD = 0;
const ACTION_CHECK = 1;
const ACTION_CALL = 2;
const ACTION_BET = 3;
const ACTION_RAISE = 4;
const ACTION_ALLIN = 5;

const intToDollars = (i: number) => {
	const dollars = i / 100;
	return `$${dollars.toFixed(2)}`;
};

const sendAction = (action: object, conn: WebSocket) => {
	conn.send(JSON.stringify(action));
}

interface Props {
	tableId: string;
	playerId: string;
	table: TableState | null;
	player: PlayerState | null;
	connected: boolean;
	conn: WebSocket;
}

const ControlBar = ({ tableId, playerId, table, player, connected, conn }: Props) => {
	const [ready, setReady] = useState(false);
	const [bet, setBet] = useState(0);
	const [prevState, setPrevState] = useState(TABLE_STATE_UNDEFINED);

	if(prevState !== TABLE_STATUS_DONE && table?.Status === TABLE_STATUS_DONE) {
		setReady(false);
	}
	if (table && prevState !== table.Status) {
		setPrevState(table.Status)
	}

	if (!connected || !player) {
		return null;
	}

	const myTurn = table
		? table.Seats[table.ActiveIdx].ID === player.ID
		: false;

	if (!ready &&
		table &&
		player &&
		player.Chips < 1 &&
		(player.ChipsInPot < 1 ||
			table.Status === TABLE_STATUS_DONE)) {
		return (
			<div
				className="h-20 w-240 bg-[#444444] m-auto flex items-center justify-center max-sm:h-16 max-sm:w-full"
			>
				<button
					className="h-10 w-48"
					onClick={() => {
						sendAction({
							Type: MSG_TYPE_BUY_IN,
							PlayerId: player.ID,
							RoomId: tableId,
						}, conn);
						setReady(true);
					}}
				>
					{`BUY IN (${intToDollars(table.Options.Buyin)})`}
				</button>
			</div>
		);
	}
	if (!ready) {
		return (
			<div
				className="h-20 w-240 bg-[#444444] m-auto flex items-center justify-center max-sm:h-16 max-sm:w-full"
			>
				<button
					className="h-10 w-40"
					onClick={() => {
						sendAction({
							Type: MSG_TYPE_READY,
							PlayerId: playerId,
							RoomId: tableId
						}, conn);
						setReady(true);
					}}
				>
					READY
				</button>
			</div>
		);
	}
	if (!table || table.Status === TABLE_STATUS_DONE) {
		return (
			<div
				className="h-20 w-240 bg-[#444444] m-auto flex items-center justify-center max-sm:h-16 max-sm:w-full"
			>
				Waiting for other players...
			</div>
		);
	}
	// bet starts at 0, before the big blind is known
	const betAmount = Math.max(bet, table.Options.Stakes.BigBlind);

	return (
		<div
			className="h-20 w-240 bg-[#444444] m-auto flex items-center max-sm:h-auto max-sm:w-full max-sm:flex-wrap max-sm:gap-y-2 max-sm:py-2"
		>
			<div className="flex-1 flex flex-col items-center justify-center gap-1 max-sm:flex-none max-sm:basis-1/3">
				<button
					className="h-10 w-2/3 max-sm:h-11 max-sm:w-[90%]"
					disabled={!myTurn}
					onClick={() =>
						sendAction(
							{
								Type: MSG_TYPE_PLAYER_ACTION,
								PlayerId: player.ID,
								RoomId: tableId,
								Action: { Type: ACTION_FOLD }
							},
							conn
						)
					}
				>
					FOLD
				</button>
			</div>
			<div className="flex-1 flex flex-col items-center justify-center gap-1 max-sm:flex-none max-sm:basis-1/3">
				<button
					className="h-10 w-2/3 max-sm:h-11 max-sm:w-[90%]"
					disabled={!myTurn}
					onClick={() =>
						sendAction(
							{
								Type: MSG_TYPE_PLAYER_ACTION,
								PlayerId: player.ID,
								RoomId: tableId,
								Action: {
									Type:
										table.Owed !== 0
											? ACTION_CALL
											: ACTION_CHECK
								}
							},
							conn
						)
					}
				>
					{table.Owed !== 0 ? "CALL" : "CHECK"}
				</button>
			</div>
			<div className="flex-1 flex flex-col items-center justify-center gap-1 max-sm:order-last max-sm:flex-none max-sm:basis-full max-sm:box-border max-sm:flex-row max-sm:gap-3 max-sm:px-3">
				<button
					className="h-10 w-2/3 max-sm:h-11 max-sm:w-28"
					disabled={
						!myTurn || table.Owed > player.Chips
					}
					onClick={() => {
						sendAction(
							{
								Type: MSG_TYPE_PLAYER_ACTION,
								PlayerId: player.ID,
								RoomId: tableId,
								Action: {
									Type:
										table.Owed !== 0
											? ACTION_RAISE
											: ACTION_BET,
									Chips: betAmount
								}
							},
							conn
						);
						setBet(table.Options.Stakes.BigBlind);
					}}
				>
					{table.Owed !== 0 ? "RAISE" : "BET"}
				</button>
				<div className="flex w-2/3 items-center gap-1 max-sm:w-auto max-sm:min-w-0 max-sm:flex-1">
					<input
						type="range"
						className="min-w-0 flex-1"
						value={betAmount}
						max={player.Chips}
						min={table.Options.Stakes.BigBlind}
						step={table.Options.Stakes.BigBlind}
						onChange={(e) => {
							const newBet = parseInt(e.target.value, 10);
							setBet(newBet);
						}}
					/>
					<input type="text" className="box-border w-16 text-center" value={intToDollars(betAmount)} disabled />
				</div>
			</div>
			<div className="flex-1 flex flex-col items-center justify-center gap-1 max-sm:flex-none max-sm:basis-1/3">
				<button
					disabled={!myTurn}
					className="h-10 w-2/3 max-sm:h-11 max-sm:w-[90%]"
					onClick={() =>
						sendAction(
							{
								Type: MSG_TYPE_PLAYER_ACTION,
								PlayerId: player.ID,
								RoomId: tableId,
								// the server rejects ALLIN when owed exceeds the stack; a short CALL goes all in
								Action: { Type: table.Owed > player.Chips ? ACTION_CALL : ACTION_ALLIN }
							},
							conn
						)
					}
				>
					ALL IN
				</button>
			</div>
		</div>
	);
}


export default ControlBar;
