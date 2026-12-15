package room

import (
	"fmt"
	"log"
	"math/rand/v2"
	"reflect"
	"time"

	"github.com/alcamerone/joker/hand"
	"github.com/alcamerone/joker/table"
	"github.com/alcamerone/pocket2s/server/messaging"
	"github.com/alcamerone/pocket2s/server/random"
)

type Player struct {
	Id           string
	TablePos     int
	Ready        bool
	SittingOut   bool
	Broke        bool
	ConnectionId string
}

type RoomOpts struct {
	BuyIn      int
	BigBlind   int
	SmallBlind int
	Ante       int
}

type Room struct {
	Id        string
	Opts      RoomOpts
	PlayerMap map[string]*Player
	GameTable *table.Table

	Version int64 `,json:"-"` // Version is used for optimistic locking in e.g. DynamoDB
}

type State struct {
	Id             string
	Opts           RoomOpts
	PlayerMap      map[string]Player
	GameTableState table.State

	Version   int64 `,json:"-"` // Version is used for optimistic locking in e.g. DynamoDB
	ExpiresAt int64
}

func NewRoom(id string, opts RoomOpts) *Room {
	return &Room{
		Id:        id,
		PlayerMap: make(map[string]*Player, messaging.MAX_PLAYERS),
		Opts:      opts,
	}
}

func RehydrateRoom(s State) *Room {
	pm := make(map[string]*Player)
	for id, p := range s.PlayerMap {
		pm[id] = &p
	}

	var gt *table.Table
	if !reflect.ValueOf(s.GameTableState).IsZero() {
		gt = table.NewFromState(
			// Each round will have cards chosen from the deck using a different random seed,
			// which is fine. If anything, less easy to predict..?
			hand.NewDealer(
				rand.New(
					random.NewConcurrencySafeSource(
						uint64(time.Now().UnixNano()),
						uint64(time.Now().UnixNano())+uint64(time.Millisecond),
					),
				),
			),
			s.GameTableState)
	}

	return &Room{
		Id:        s.Id,
		Opts:      s.Opts,
		PlayerMap: pm,
		GameTable: gt,
		Version:   s.Version,
	}
}

func (r *Room) State() State {
	pm := make(map[string]Player, messaging.MAX_PLAYERS)
	for id, p := range r.PlayerMap {
		pm[id] = *p
	}
	return State{
		Id:             r.Id,
		Opts:           r.Opts,
		PlayerMap:      pm,
		GameTableState: r.GameTable.State(),
		Version:        r.Version,
	}
}

func (r *Room) GetPlayerIds() []string {
	playerIds := make([]string, len(r.PlayerMap))
	for _, player := range r.PlayerMap {
		playerIds[player.TablePos] = player.Id
	}
	return playerIds
}

func (r *Room) PlayersAreReady() bool {
	if len(r.PlayerMap) < 2 {
		return false
	}
	var nSittingOut int
	for _, player := range r.PlayerMap {
		if !player.Ready && !player.SittingOut && !player.Broke {
			return false
		}
		if player.SittingOut || player.Broke {
			nSittingOut++
		}
	}
	if len(r.PlayerMap)-nSittingOut < 2 {
		return false
	}
	return true
}

func (r *Room) ResetPlayersReady() {
	for _, p := range r.PlayerMap {
		p.Ready = false
		ps := r.GetPlayerState(p.Id)
		if ps.Chips == 0 {
			p.Broke = true
		}
	}
}

func (r *Room) GetPlayersSittingOut() []string {
	sittingOut := make([]string, 0)
	for _, p := range r.PlayerMap {
		if p.SittingOut {
			sittingOut = append(sittingOut, p.Id)
		}
	}
	return sittingOut
}

func (r *Room) GetPlayerState(playerId string) table.Player {
	if r.GameTable == nil {
		return table.Player{}
	}
	for _, s := range r.GameTable.Seats() {
		if s.ID == playerId {
			return s
		}
	}
	log.Printf("Could not find player %s at table", playerId)
	return table.Player{}
}

func (r *Room) GetObfuscatedTableState() table.State {
	tableState := r.GameTable.State()
	tableState.Deck = nil
	seats := make([]table.Player, len(tableState.Seats))
	for i, player := range tableState.Seats {
		seats[i] = table.Player{
			ID:    player.ID,
			Chips: player.Chips,
		}
		if tableState.Status != table.Done {
			seats[i].ChipsInPot = player.ChipsInPot
		}
		if player.Folded || player.SittingOut {
			// Send an empty array to signal to the front-end
			// that this player has no cards
			seats[i].Cards = make([]hand.Card, 0)
		} else if tableState.Status == table.Done &&
			len(tableState.Result.Contestants) > 1 &&
			r.PlayerIsContesting(player.ID) {
			seats[i].Cards = player.Cards
		}
	}
	tableState.Seats = seats
	if len(tableState.Result.Contestants) == 1 {
		// Won on a fold: the winner's hole cards must stay hidden. Copy the
		// slices so the shared table result is not modified.
		tableState.Result = table.Result{
			Winners:     withoutCards(tableState.Result.Winners),
			Contestants: withoutCards(tableState.Result.Contestants),
			TableCards:  tableState.Result.TableCards,
		}
	}
	return tableState
}

func withoutCards(players []table.Player) []table.Player {
	out := make([]table.Player, len(players))
	for i, p := range players {
		p.Cards = nil
		out[i] = p
	}
	return out
}

func (r *Room) PlayerIsContesting(playerId string) bool {
	for _, contestant := range r.GameTable.State().Result.Contestants {
		if contestant.ID == playerId {
			return true
		}
	}
	return false
}

func (r *Room) GetResultStr() string {
	tableState := r.GameTable.State()
	if tableState.Result.Winners == nil ||
		tableState.Result.Contestants == nil ||
		tableState.Result.TableCards == nil {
		return ""
	}
	if len(tableState.Result.Contestants) == 1 {
		return fmt.Sprintf("%s wins.", tableState.Result.Winners[0].ID)
	}
	resultStr := ""
	winningHands := make([]string, len(tableState.Result.Winners))
	var h *hand.Hand
	for i, winner := range tableState.Result.Winners {
		h = hand.New(append(winner.Cards, tableState.Result.TableCards...))
		winningHands[i] = h.Description()
	}
	if len(winningHands) == 1 {
		resultStr += fmt.Sprintf(
			"%s wins with %s",
			tableState.Result.Winners[0].ID,
			winningHands[0])
		return resultStr
	}
	for _, winner := range tableState.Result.Winners {
		resultStr += winner.ID + ", "
	}
	resultStr += "split the pot with "
	for _, handStr := range winningHands {
		resultStr += handStr + ", "
	}
	resultStr += "respectively."
	return resultStr
}

// madeHandCards returns only the cards that make up the hand's ranking, leaving out
// kickers: a pair is two cards, two pair four, and so on. hand.Cards() lists the
// most-paired cards first, so the made hand is a prefix of it.
func madeHandCards(h *hand.Hand) []hand.Card {
	cards := h.Cards()
	n := len(cards)
	switch h.Ranking() {
	case hand.HighCard:
		n = 1
	case hand.Pair:
		n = 2
	case hand.TwoPair, hand.FourOfAKind:
		n = 4
	case hand.ThreeOfAKind:
		n = 3
	}
	return cards[:n]
}

// GetWinningCards returns the cards that made each winner's hand (kickers excluded), de-duplicated.
// It returns nil unless the hand went to showdown (no highlight on a fold win).
func (r *Room) GetWinningCards() []hand.Card {
	if r.GameTable == nil {
		return nil
	}
	st := r.GameTable.State()
	if st.Status != table.Done || len(st.Result.Contestants) <= 1 {
		return nil
	}
	var out []hand.Card
	seen := make(map[hand.Card]bool)
	for _, winner := range st.Result.Winners {
		// Fresh slice: appending onto winner.Cards could write into the table's backing array.
		cards := make([]hand.Card, 0, len(winner.Cards)+len(st.Result.TableCards))
		cards = append(cards, winner.Cards...)
		cards = append(cards, st.Result.TableCards...)
		for _, c := range madeHandCards(hand.New(cards)) {
			if !seen[c] {
				seen[c] = true
				out = append(out, c)
			}
		}
	}
	return out
}

func (r *Room) GetPlayerByConnectionId(connId string) *Player {
	for _, p := range r.PlayerMap {
		if p.ConnectionId == connId {
			return p
		}
	}
	return nil
}

func (r *Room) HandleMessageFromPlayer(msg messaging.FromPlayerMessage) (State, error) {
	var err error
	player := r.PlayerMap[msg.PlayerId] // TODO handle player not found? Should this happen up-stream?
	switch msg.Type {
	case messaging.MessageTypeHello:
		// No effect on table state
	case messaging.MessageTypeReady, messaging.MessageTypeSitOut:
		isReady := msg.Type == messaging.MessageTypeReady
		player.Ready = isReady
		player.SittingOut = !isReady
		if r.GameTable != nil {
			pState := r.GetPlayerState(player.Id)
			if pState.ID == player.Id {
				// Player already seated at table
				r.GameTable.SetPlayerDefaulting(player.Id, !isReady)
			} else {
				r.GameTable.AddPlayer(player.Id, !isReady)
			}
		}
		if isReady {
			log.Printf("%s is ready", player.Id)
		} else {
			log.Printf("%s is sitting out", player.Id)
		}
		if (r.GameTable == nil || r.GameTable.State().Status == table.Done) &&
			r.PlayersAreReady() {
			// START THE GAME ALREADY
			log.Println("Players are ready, starting a round")
			if r.GameTable == nil {
				r.GameTable = table.New(
					hand.NewDealer(
						rand.New(
							random.NewConcurrencySafeSource(
								uint64(time.Now().UnixNano()),
								uint64(time.Now().UnixNano())+uint64(time.Millisecond),
							),
						),
					),
					table.Options{
						Buyin:   r.Opts.BuyIn,
						Variant: table.TexasHoldem,
						Stakes: table.Stakes{
							BigBlind:   r.Opts.BigBlind,
							SmallBlind: r.Opts.SmallBlind,
							Ante:       r.Opts.Ante,
						},
						Limit:   table.NoLimit,
						OneShot: true,
					},
					r.GetPlayerIds(),
					r.GetPlayersSittingOut())
			} else {
				r.GameTable.NewRound()
			}
		}
		return r.State(), nil
	case messaging.MessageTypeBuyIn:
		if r.GameTable != nil {
			err = r.GameTable.BuyPlayerIn(player.Id)
			if err != nil {
				log.Printf("error buying %s in; not found", player.Id)
			}
			player.Broke = false
			r.PlayerMap[msg.PlayerId] = player
			return r.HandleMessageFromPlayer(messaging.FromPlayerMessage{
				PlayerId: msg.PlayerId,
				Type:     messaging.MessageTypeReady})
		}
	case messaging.MessageTypePlayerAction:
		if player.Id != r.GameTable.Active().ID {
			log.Printf(
				"Ignoring action request %s from player %s as it is not their turn",
				msg.Action.Type.String(),
				player.Id)
			return State{}, table.ErrIllegalAction
		}
		_, err := r.GameTable.Act(msg.Action)
		if err != nil {
			log.Printf("Error performing action by player %s: %s", player.Id, err.Error())
			return State{}, err
		}
		if r.GameTable.State().Status == table.Done {
			r.ResetPlayersReady()
		}
		return r.State(), err
	default:
		return State{}, fmt.Errorf("invalid message type %d", msg.Type)
	}
	return r.State(), nil
}
