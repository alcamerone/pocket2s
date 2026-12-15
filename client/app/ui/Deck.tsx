"use client";

import React from "react";
import CardContainer from "./CardContainer";

/*const range = (start, count) =>
  Array.apply(0, Array(count)).map((element, index) => {
    return index + start;
  });

const spreadShuffle = (i) => ({
  x: Math.cos(i) * Math.floor(Math.random() * 200 + 1),
  y: Math.sin(i) * Math.floor(Math.random() * 200 + 1),
  z: 0
});

const spread = (i) => ({
  x: i * 12 - 100,
  y: 50,
  z: 0
});

const fan = (i) => ({
  x: Math.cos(i) * 95 + 400,
  y: Math.sin(i) * 95,
  z: i
});*/

const stack = (i: number) => ({
  x: 0.1 * i,
  y: 0.1 * i,
  z: i
});

const suits = ["♦", "♣", "♥", "♠"];
const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "T", "J", "Q", "K"];

const getInitialDeck = () =>
  ranks.flatMap((r) => suits.map((s) => ({ rank: r, suit: s })));

interface Props {
  board?: string[];
  size?: number;
  boardXoffset?: number;
  boardYoffset?: number;
  flipOnHover?: boolean;
  step?: number;
  hideStack?: boolean;
  winningCards?: string[];
}

const DeckContainer = ({
  board = [],
  size = 200,
  flipOnHover = false,
  boardXoffset = 475,
  boardYoffset = 300,
  step = size,
  hideStack = false,
  winningCards = []
}: Props) => {
  return (
    <div>
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={"slot" + i}
          data-testid="board-slot"
          className="absolute rounded border border-dashed border-on-secondary-container/40"
          style={{
            left: boardXoffset + step * i,
            top: boardYoffset,
            width: size * 0.75,
            height: size,
            zIndex: 0
          }}
        />
      ))}
      {getInitialDeck().map((card, i) => {
        return (
          <CardContainer
            index={i}
            key={card.rank + card.suit}
            board={board}
            card={card}
            faceDown={true}
            size={size}
            boardXoffset={boardXoffset} // board x offset relative to stack
            boardYoffset={boardYoffset} // board y offset relative to stack
            mapXYZ={stack}
            flipOnHover={flipOnHover}
            step={step}
            hideStack={hideStack}
            winningCards={winningCards}
          />
        );
      })}
    </div>
  );
}

export default DeckContainer;
