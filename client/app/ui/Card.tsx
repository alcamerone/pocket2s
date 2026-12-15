"use client";

import React from "react";
import { useCompact } from "../Stage";
import CT from "../../public/cards/10C.svg";
import DT from "../../public/cards/10D.svg";
import HT from "../../public/cards/10H.svg";
import ST from "../../public/cards/10S.svg";
import C2 from "../../public/cards/2C.svg";
import D2 from "../../public/cards/2D.svg";
import H2 from "../../public/cards/2H.svg";
import S2 from "../../public/cards/2S.svg";
import C3 from "../../public/cards/3C.svg";
import D3 from "../../public/cards/3D.svg";
import H3 from "../../public/cards/3H.svg";
import S3 from "../../public/cards/3S.svg";
import C4 from "../../public/cards/4C.svg";
import D4 from "../../public/cards/4D.svg";
import H4 from "../../public/cards/4H.svg";
import S4 from "../../public/cards/4S.svg";
import C5 from "../../public/cards/5C.svg";
import D5 from "../../public/cards/5D.svg";
import H5 from "../../public/cards/5H.svg";
import S5 from "../../public/cards/5S.svg";
import C6 from "../../public/cards/6C.svg";
import D6 from "../../public/cards/6D.svg";
import H6 from "../../public/cards/6H.svg";
import S6 from "../../public/cards/6S.svg";
import C7 from "../../public/cards/7C.svg";
import D7 from "../../public/cards/7D.svg";
import H7 from "../../public/cards/7H.svg";
import S7 from "../../public/cards/7S.svg";
import C8 from "../../public/cards/8C.svg";
import D8 from "../../public/cards/8D.svg";
import H8 from "../../public/cards/8H.svg";
import S8 from "../../public/cards/8S.svg";
import C9 from "../../public/cards/9C.svg";
import D9 from "../../public/cards/9D.svg";
import H9 from "../../public/cards/9H.svg";
import S9 from "../../public/cards/9S.svg";
import CJ from "../../public/cards/JC.svg";
import DJ from "../../public/cards/JD.svg";
import HJ from "../../public/cards/JH.svg";
import SJ from "../../public/cards/JS.svg";
import CQ from "../../public/cards/QC.svg";
import DQ from "../../public/cards/QD.svg";
import HQ from "../../public/cards/QH.svg";
import SQ from "../../public/cards/QS.svg";
import CK from "../../public/cards/KC.svg";
import DK from "../../public/cards/KD.svg";
import HK from "../../public/cards/KH.svg";
import SK from "../../public/cards/KS.svg";
import CA from "../../public/cards/AC.svg";
import DA from "../../public/cards/AD.svg";
import HA from "../../public/cards/AH.svg";
import SA from "../../public/cards/AS.svg";
import back from "../../public/cards/back.svg";

const cardImgMap: Record<string, { src: string }> = {
  "2♣": C2,
  "2♦": D2,
  "2♥": H2,
  "2♠": S2,
  "3♣": C3,
  "3♦": D3,
  "3♥": H3,
  "3♠": S3,
  "4♣": C4,
  "4♦": D4,
  "4♥": H4,
  "4♠": S4,
  "5♣": C5,
  "5♦": D5,
  "5♥": H5,
  "5♠": S5,
  "6♣": C6,
  "6♦": D6,
  "6♥": H6,
  "6♠": S6,
  "7♣": C7,
  "7♦": D7,
  "7♥": H7,
  "7♠": S7,
  "8♣": C8,
  "8♦": D8,
  "8♥": H8,
  "8♠": S8,
  "9♣": C9,
  "9♦": D9,
  "9♥": H9,
  "9♠": S9,
  "T♣": CT,
  "T♦": DT,
  "T♥": HT,
  "T♠": ST,
  "J♣": CJ,
  "J♦": DJ,
  "J♥": HJ,
  "J♠": SJ,
  "Q♣": CQ,
  "Q♦": DQ,
  "Q♥": HQ,
  "Q♠": SQ,
  "K♣": CK,
  "K♦": DK,
  "K♥": HK,
  "K♠": SK,
  "A♣": CA,
  "A♦": DA,
  "A♥": HA,
  "A♠": SA,
  Xx: back
};

// the compact faces are served from public/ under the same file names as the full ones
const SUIT_LETTERS: Record<string, string> = { "♣": "C", "♦": "D", "♥": "H", "♠": "S" };
const compactSrc = (card: string) => {
  const suit = SUIT_LETTERS[card.slice(-1)];
  return suit && `/cards/minimal/${card.slice(0, -1).replace("T", "10")}${suit}.svg`;
};

// front/back stack on top of each other; the back is pre-rotated so it shows after a flip
const FACE = "absolute top-0 left-0 h-full w-full backface-hidden";
const BACK = `${FACE} rotate-y-180`;

interface Props {
  card: string;
  faceDown: boolean;
  rotationY: number;
  highlight?: boolean;
}

const Card = ({ card, faceDown, rotationY, highlight = false }: Props) => {
  const compact = useCompact();
  const face = (compact && compactSrc(card)) || cardImgMap[card]?.src;
  return (
    <div
      className={`h-full w-full transform-3d will-change-transform transition-transform duration-200 ease-in-out motion-reduce:transition-none ${
        highlight ? `ring-primary ${compact ? "ring-2 rounded-[12%/9%]" : "ring-4 rounded-[4%/3%]"}` : ""
      }`}
      style={{ transform: `rotateY(${rotationY}deg)` }}>
      <img
        className={faceDown === true ? FACE : BACK}
        src={back.src}
        alt={card}
      />
      <img
        className={faceDown === true ? BACK : FACE}
        src={face}
        alt={card}
      />
    </div>
  );
}

export default React.memo(Card);
