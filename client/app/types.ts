// Mirrors the JSON sent by the Go server (server/messaging and joker/table).
export interface PlayerState {
	ID: string;
	Chips: number;
	ChipsInPot: number;
	Cards: string[] | null;
}

export interface TableState {
	Options: { Buyin: number; Stakes: { BigBlind: number } };
	Seats: PlayerState[];
	Cards: string[] | null;
	Status: number;
	ActiveIdx: number;
	DealerIdx: number;
	SmallBlindIdx: number;
	BigBlindIdx: number;
	Pot: number;
	Owed: number;
	// Only populated once the hand is done (Status 2); Winners is null before that.
	Result?: { Winners: { ID: string }[] | null };
}
