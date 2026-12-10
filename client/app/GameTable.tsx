"use client";

import React, { Fragment, useState, useEffect } from "react";
import Player from "./Player";
import ControlBar from "./ControlBar";
import config from "./config";
import Deck from "./ui/Deck";
import { useCompact } from "./Stage";
import type { PlayerState, TableState } from "./types";

const MSG_TYPE_HELLO = 1;
const MSG_TYPE_TABLE_STATE = 5;
const MSG_TYPE_PLAYER_ACTION = 6;
const MSG_TYPE_ILLEGAL_ACTION = 7;
const MSG_TYPE_PLAYER_CONNECTED = 8;
const MSG_TYPE_PLAYER_DISCONNECTED = 9;
const MSG_TYPE_PING = 10;

const RECONNECT_DELAY_MS = 2000;
// API Gateway closes connections that have been idle for 10 minutes
const PING_INTERVAL_MS = 4 * 60 * 1000;

const intToDollars = (i: number) => {
	const dollars = i / 100;
	return `$${dollars.toFixed(2)}`;
};

const SEAT_BOX = "bg-[purple] border-2 border-solid border-black";

const GameTable = ({ tableId, playerId }: { tableId: string; playerId: string }) => {
	const compact = useCompact();
	const [error, setError] = useState<string | null>(null);
	const [conn, setConn] = useState<WebSocket | null>(null);
	const [connected, setConnected] = useState(false);
	const [connectionCount, setConnectionCount] = useState(0);
	const [table, setTable] = useState<TableState | null>(null);
	const [player, setPlayer] = useState<PlayerState | null>(null);
	const [result, setResult] = useState<string | undefined>(undefined);

	const processMessage = (msg: MessageEvent<string>) => {
		let data;
		try {
			data = JSON.parse(msg.data);
		} catch (e) {
			console.log(`Error parsing message ${msg.data}: ${e}`);
			return;
		}
		console.log("Received message:", data);
		switch (data.Type) {
			case MSG_TYPE_HELLO: {
				const gameInProgress =
					data.TableState && data.TableState.Seats && data.TableState.Seats.length > 0;
				setConnected(true);
				setConnectionCount((count) => count + 1);
				if (gameInProgress) { setTable(data.TableState) } else { setTable(null) };
				setPlayer(data.PlayerState);
				break;
			}
			case MSG_TYPE_TABLE_STATE:
			case MSG_TYPE_ILLEGAL_ACTION: {
				setTable(data.TableState);
				setPlayer(data.PlayerState);
				setResult(data.Result);
				break;
			}
			case MSG_TYPE_PLAYER_ACTION:
			case MSG_TYPE_PLAYER_CONNECTED:
			case MSG_TYPE_PLAYER_DISCONNECTED: {
				// TODO show these to the player
				break;
			}
			default: {
				console.log("Received unrecognised message type", data.Type);
			}
		}
	}

	useEffect(() => {
		let unmounted = false;
		let ws: WebSocket;
		let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
		let pingTimer: ReturnType<typeof setInterval> | undefined;

		const connect = () => {
			ws = new WebSocket(`${config.hostUrl}?roomId=${tableId}&playerId=${playerId}`);

			ws.onopen = () => {
				setError(null);
				ws.send(JSON.stringify({ Type: MSG_TYPE_HELLO, RoomId: tableId, PlayerId: playerId }));
				clearInterval(pingTimer);
				pingTimer = setInterval(() => {
					ws.send(JSON.stringify({ Type: MSG_TYPE_PING, RoomId: tableId, PlayerId: playerId }));
				}, PING_INTERVAL_MS);
			}

			ws.onmessage = processMessage;

			ws.onerror = (e) => {
				console.log("Error on connection", e);
				setError("There was a problem with the connection to the server.");
			}

			ws.onclose = () => {
				clearInterval(pingTimer);
				if (unmounted) {
					return;
				}
				setConnected(false);
				reconnectTimer = setTimeout(connect, RECONNECT_DELAY_MS);
			}
			setConn(ws);
		};

		connect();
		
		return () => {
			unmounted = true;
			clearTimeout(reconnectTimer);
			clearInterval(pingTimer);
			ws.close();
		}
	}, [tableId, playerId]);

	if (error) {
		return (
			<div
				className="h-120 w-240 m-auto text-center max-sm:h-auto max-sm:w-full max-sm:py-10"
			>
				Sorry, there was an error: {error} Retrying...
			</div>
		);
	}
	if (!connected || !conn) {
		return (
			<div
				className="h-120 w-240 m-auto text-center max-sm:h-auto max-sm:w-full max-sm:py-10"
			>
				Please wait, connecting to Pocket2s server...
			</div>
		);
	}
	if (!table) {
		return (
			<Fragment>
				<div
					className="h-120 w-240 m-auto text-center max-sm:h-auto max-sm:w-full max-sm:py-10"
				>
					Waiting for other players...
				</div>
				<ControlBar
					key={connectionCount}
					connected={connected}
					tableId={tableId}
					table={table}
					playerId={playerId}
					player={player}
					conn={conn}
				/>
			</Fragment>
		);
	}
	if (compact) {
		// Portrait: opponents on top, the board in the middle, you and the controls at the bottom
		const heroSeat = table.Seats.findIndex((seat) => seat.ID === player?.ID);
		const opponents = table.Seats.flatMap((_, i) => (i === heroSeat ? [] : [i]));
		return (
			<div className="flex min-h-dvh flex-col">
				<div className="grid grid-cols-2 gap-1 p-1">
					{opponents.map((i) => (
						<div key={i} className={SEAT_BOX}>
							<Player table={table} seat={i} player={player} mode="opponent" />
						</div>
					))}
				</div>
				<div className="flex flex-1 items-center">
					<div className="w-full bg-[darkgreen] py-3">
						<div className="deck-container relative mx-auto h-14 w-73">
							<Deck board={table.Cards ? table.Cards : []} boardXoffset={55} boardYoffset={0} size={50} />
						</div>
						<div>{result ? result : "POT: " + intToDollars(table.Pot)}</div>
					</div>
				</div>
				{heroSeat >= 0 && (
					<div className={`${SEAT_BOX} m-1`}>
						<Player table={table} seat={heroSeat} player={player} mode="hero" />
					</div>
				)}
				<ControlBar
					key={connectionCount}
					connected={connected}
					tableId={tableId}
					table={table}
					playerId={playerId}
					player={player}
					conn={conn}
				/>
			</div>
		);
	}
	// Only seats with a player get a box; the others are left empty
	const seat = (i: number) => (
		<td
			className={
				table.Seats[i]
					? "w-60 h-40 " + SEAT_BOX
					: "w-60 h-40"
			}
		>
			<Player table={table} seat={i} player={player} />
		</td>
	);
	return (
		<Fragment>
			<table className="h-120 w-240 m-auto">
				<tbody>
					<tr>
						<td className="w-60 h-40" />
						{seat(0)}
						{seat(1)}
						<td className="w-60 h-40" />
					</tr>
					<tr>
						{seat(2)}
						<td
							colSpan={2}
							className="w-120 h-40 text-center bg-[darkgreen]"
						>
							<div
								className="deck-container relative h-10 w-[93%] m-auto mb-17.5"
							>
								<Deck
									board={
										table.Cards
											? table.Cards
											: []
									}
									boardXoffset={80}
									boardYoffset={30}
									size={60}
								/>
							</div>
							<div>
								{result
									? result
									: "POT: " + intToDollars(table.Pot)}
							</div>
						</td>
						{seat(3)}
					</tr>
					<tr>
						<td className="w-60 h-40" />
						{seat(4)}
						{seat(5)}
						<td className="w-60 h-40" />
					</tr>
				</tbody>
			</table>
			<ControlBar
				key={connectionCount}
				connected={connected}
				tableId={tableId}
				table={table}
				playerId={playerId}
				player={player}
				conn={conn}
			/>
		</Fragment>
	);
}

export default GameTable;
