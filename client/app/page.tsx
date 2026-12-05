"use client";

import { useSyncExternalStore } from "react";
import GameTable from "./GameTable";

const subscribe = () => () => {};

export default function Page() {
  // null while prerendering: the URL is only known in the browser
  const pathname = useSyncExternalStore(subscribe, () => window.location.pathname, () => null);
  if (pathname === null) {
    return null;
  }
  const [, tableId, playerId] = pathname.split("/");
  return (
    <div className="h-screen text-center w-screen">
      {tableId && playerId
        ? <GameTable tableId={tableId} playerId={playerId} />
        : "No table selected."}
    </div>
  );
}
