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
				className="h-15 w-240 bg-[#444444] m-auto"
			>
				<button
					className="h-1/3 w-[19%] m-auto"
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
				className="h-15 w-240 bg-[#444444] m-auto"
			>
				<button
					className="h-1/3 w-[10%] m-auto"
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
				className="h-15 w-240 text-center bg-[#444444] m-auto"
			>
				Waiting for other players...
			</div>
		);
	}
	return (
		<div
			className="h-15 w-240 bg-[#444444] m-auto"
		>
			<div className="h-full w-1/4 inline-block">
				<button
					className="h-1/3 w-2/3 m-auto"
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
			<div className="h-full w-1/4 inline-block">
				<button
					className="h-1/3 w-2/3 m-auto"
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
			<div className="h-full w-1/4 inline-block">
				<button
					className="h-1/3 w-2/3 m-auto block"
					disabled={
						!myTurn || table.Owed > player.Chips
					}
					onClick={() => {
						let thisBet = bet;
						if (thisBet < table.Options.Stakes.BigBlind) {
							thisBet = table.Options.Stakes.BigBlind;
						}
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
									Chips: thisBet
								}
							},
							conn
						);
						setBet(table.Options.Stakes.BigBlind);
					}}
				>
					{table.Owed !== 0 ? "RAISE" : "BET"}
				</button>
				<input
					type="range"
					className="w-2/3"
					value={bet}
					max={player.Chips}
					min={table.Options.Stakes.BigBlind}
					step={table.Options.Stakes.BigBlind}
					onChange={(e) => {
						const newBet = parseInt(e.target.value, 10);
						setBet(newBet);
					}}
				/>
				<input type="text" value={intToDollars(bet)} disabled />
			</div>
			<div className="h-full w-1/4 inline-block">
				<button
					disabled={
						!myTurn || table.Owed > player.Chips
					}
					className="h-1/3 w-2/3 m-auto"
					onClick={() =>
						sendAction(
							{
								Type: MSG_TYPE_PLAYER_ACTION,
								PlayerId: player.ID,
								RoomId: tableId,
								Action: { Type: ACTION_ALLIN }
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
