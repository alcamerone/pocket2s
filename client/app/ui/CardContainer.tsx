"use client";

import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import Card from "./Card";

interface CardValue {
  rank: string;
  suit: string;
}

type MapXYZ = (index: number) => { x: number; y: number; z: number };

const dealBoard = (value: string, board: string[], step: number, boardX: number, boardY: number): MapXYZ => {
  return () => ({
    x: boardX + step * board.indexOf(value),
    y: boardY,
    z: 0
  });
};

interface Props {
  card: CardValue;
  board: string[];
  index: number;
  size: number;
  step?: number;
  hideStack?: boolean;
  boardXoffset: number;
  boardYoffset: number;
  flipOnHover: boolean;
  mapXYZ: MapXYZ;
  faceDown: boolean;
  winningCards?: string[];
}

const CardContainer = ({ card, board, index, size, step = size, hideStack = false, boardXoffset, boardYoffset, flipOnHover, mapXYZ, faceDown, winningCards = [] }: Props) => {
  const [rotationY, setRotationY] = useState(0);
  const cardValue = card.rank + card.suit;
  const boardIndex = board.indexOf(cardValue);
  const boardCard = boardIndex !== -1;
  const zIndex = boardCard ? boardIndex + 1 : 1;

  // reset during render, not in the effect, so an off-board card is never painted flipped
  if (!boardCard && rotationY !== 0) {
    setRotationY(0);
  }

  useEffect(() => {
    if (!boardCard) return;
    const delay = 500 * (1 / (1 + boardIndex) / 10 + 1);
    const timer = setTimeout(() => setRotationY(180), delay);
    return () => clearTimeout(timer);
  }, [boardCard, boardIndex]);

  const flipCard = () => setRotationY((deg) => (deg === 0 ? 180 : 0));

  const width = size * 0.75;
  const height = size;
  if (board.includes(cardValue) === true) {
    mapXYZ = dealBoard(cardValue, board, step, boardXoffset, boardYoffset);
  }
  const { x, y } = mapXYZ(index); // coords to interpolate to

  if (hideStack && !boardCard) return null;

  return (
    <div
      onMouseEnter={
        flipOnHover ? () => (board.includes(cardValue) ? flipCard() : null) : undefined
      }
      onMouseLeave={
        flipOnHover ? () => (board.includes(cardValue) ? flipCard() : null) : undefined
      }
    >
      <motion.div
        initial={{ x:0, y: 0 }}
        animate={{ x, y }}
        transition={{ type: "spring", stiffness: 340, damping: 30 }}
        style={{ position: "absolute", width, height, zIndex }}
        className="relative perspective-[400px]"
      >
        <Card
          card={cardValue.toUpperCase()}
          faceDown={faceDown}
          rotationY={rotationY}
          highlight={boardCard && winningCards.includes(cardValue)}
        />
      </motion.div>
    </div>
  );
}


export default CardContainer;
