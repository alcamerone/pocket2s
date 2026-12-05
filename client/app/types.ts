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
	Pot: number;
	Owed: number;
}
