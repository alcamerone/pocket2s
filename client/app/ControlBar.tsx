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

const BAR = "bg-surface-container-low border-t border-outline-variant";
const BTN = "rounded-md font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40";
const FILLED = "bg-primary-container text-on-primary-container";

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
				className={`${BAR} flex items-center justify-center p-3`}
			>
				<button
					className={`${BTN} ${FILLED} h-10 w-48 max-sm:h-11 max-sm:w-full`}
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
				className={`${BAR} flex items-center justify-center p-3`}
			>
				<button
					className={`${BTN} ${FILLED} h-10 w-40 max-sm:h-11 max-sm:w-full`}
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
				className={`${BAR} flex items-center justify-center p-3`}
			>
				Waiting for other players...
			</div>
		);
	}
	// bet starts at 0, before the big blind is known
	const betAmount = Math.max(bet, table.Options.Stakes.BigBlind);

	return (
		<div
			className={`${BAR} flex items-center p-3 max-sm:flex-wrap max-sm:gap-y-2 max-sm:p-2`}
		>
			<div className="flex-1 flex flex-col items-center justify-center gap-1 max-sm:flex-none max-sm:basis-1/3 max-sm:px-1">
				<button
					className={`${BTN} bg-error-container text-on-error-container h-10 w-2/3 max-sm:h-11 max-sm:w-full`}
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
			<div className="flex-1 flex flex-col items-center justify-center gap-1 max-sm:flex-none max-sm:basis-1/3 max-sm:px-1">
				<button
					className={`${BTN} bg-surface-container-high border border-outline-variant h-10 w-2/3 max-sm:h-11 max-sm:w-full`}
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
			<div className="flex-1 flex flex-col items-center justify-center gap-1 max-sm:order-first max-sm:flex-none max-sm:basis-full max-sm:box-border max-sm:flex-row max-sm:items-center max-sm:gap-2 max-sm:px-2">
				<button
					className={`${BTN} ${FILLED} h-10 w-2/3 max-sm:order-3 max-sm:h-11 max-sm:w-20`}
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
				<div className="flex w-2/3 items-center gap-1 max-sm:contents">
					<input
						type="range"
						className="min-w-0 flex-1 accent-primary rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-sm:order-1 max-sm:h-11"
						value={betAmount}
						max={player.Chips}
						min={table.Options.Stakes.BigBlind}
						step={table.Options.Stakes.BigBlind}
						onChange={(e) => {
							const newBet = parseInt(e.target.value, 10);
							setBet(newBet);
						}}
					/>
					<input type="text" className="box-border w-16 text-right font-mono max-sm:order-2 max-sm:w-20" value={intToDollars(betAmount)} disabled />
				</div>
			</div>
			<div className="flex-1 flex flex-col items-center justify-center gap-1 max-sm:flex-none max-sm:basis-1/3 max-sm:px-1">
				<button
					disabled={!myTurn}
					className={`${BTN} text-primary border border-primary h-10 w-2/3 max-sm:h-11 max-sm:w-full`}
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
