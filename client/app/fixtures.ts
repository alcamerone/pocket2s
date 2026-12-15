import type { PlayerState, TableState } from "./types";

export const seat = (ID: string, extra: Partial<PlayerState> = {}): PlayerState => ({
	ID,
	Chips: 1000,
	ChipsInPot: 0,
	Cards: null,
	...extra,
});

export const makeTable = (extra: Partial<TableState> = {}): TableState => ({
	Options: { Buyin: 5000, Stakes: { BigBlind: 100 } },
	Seats: [seat("hero"), seat("villain")],
	Cards: null,
	Status: 1,
	ActiveIdx: 0,
	DealerIdx: 0,
	SmallBlindIdx: 0,
	BigBlindIdx: 1,
	Pot: 250,
	Owed: 0,
	...extra,
});
