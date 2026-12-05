"use client";

import React, { Fragment, useState, useEffect } from "react";
import Player from "./Player";
import ControlBar from "./ControlBar";
import config from "./config";
import Deck from "./ui/Deck";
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

const GameTable = ({ tableId, playerId }: { tableId: string; playerId: string }) => {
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
				className="h-120 w-240 m-auto text-center"
			>
				Sorry, there was an error: {error} Retrying...
			</div>
		);
	}
	if (!connected || !conn) {
		return (
			<div
				className="h-120 w-240 m-auto text-center"
			>
				Please wait, connecting to Pocket2s server...
			</div>
		);
	}
	if (!table) {
		return (
			<Fragment>
				<div
					className="h-120 w-240 m-auto text-center"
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
	return (
		<Fragment>
			<table className="h-120 w-240 m-auto">
				<tbody>
					<tr>
						<td className="w-60 h-40" />
						<td
							className="w-60 h-40 bg-[purple] border-2 border-solid border-black"
						>
							<Player
								table={table}
								seat={0}
								player={player}
							/>
						</td>
						<td
							className="w-60 h-40 bg-[purple] border-2 border-solid border-black"
						>
							<Player
								table={table}
								seat={1}
								player={player}
							/>
						</td>
						<td className="w-60 h-40" />
					</tr>
					<tr>
						<td
							className="w-60 h-40 bg-[purple] border-2 border-solid border-black"
						>
							<Player
								table={table}
								seat={2}
								player={player}
							/>
						</td>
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
						<td
							className="w-60 h-40 bg-[purple] border-2 border-solid border-black"
						>
							<Player
								table={table}
								seat={3}
								player={player}
							/>
						</td>
					</tr>
					<tr>
						<td className="w-60 h-40" />
						<td
							className="w-60 h-40 bg-[purple] border-2 border-solid border-black"
						>
							<Player
								table={table}
								seat={4}
								player={player}
							/>
						</td>
						<td
							className="w-60 h-40 bg-[purple] border-2 border-solid border-black"
						>
							<Player
								table={table}
								seat={5}
								player={player}
							/>
						</td>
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
