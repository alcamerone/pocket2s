"use client";

import GameTable from "./GameTable";
import useGameSocket from "./useGameSocket";

const Game = ({ tableId, playerId }: { tableId: string; playerId: string }) => (
	<GameTable tableId={tableId} playerId={playerId} {...useGameSocket(tableId, playerId)} />
);

export default Game;
