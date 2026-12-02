import { ActionCard, Player, PotentialCard } from "../websocket_server/classes";


// *** Messages sent from the server *** //

//TODO: Implement in client side to show a message on the host that the next player has been skipped
//TODO: Show message on the player's UI that their turn has been skipped
/**
 * Sent from server to host and next player to tell that their turn has been skipped
 * @typedef {Object} TurnSkipMsg
 * @property {"TURN_SKIPPED"} type
 */

//TODO: Make buttons and cards choosable on the active players UI
/**
 * Sent to next player to tell that it is their turn
 * @typedef {Object} PlayersTurnMsg
 * @property {"PLAYERS_TURN"} type
 */

/**
 * Sent to new client to tell that connection was successful
 * @typedef {Object} WelcomeMsg
 * @property {"WELCOME"} type
 * @property {string} message - Message telling client that connection was successful
 */

/**
 * Sent to host and players to tell which screen to show
 * @typedef {Object} ShowScreenMsg
 * @property {"SHOW_SCREEN"} type
 * @property {"host-setup" | "player-setup" |
 *            "waiting-lobby" | "game-board" | "player-hand"} screen
 * - Specify to the client which screen to switch to
 */

/**
 * Sent to all clients when an error occurs
 * @typedef {Object} ErrorMsg
 * @property {"ERROR"} type
 * @property {string} message - Message telling client what error occured
 */

/**
 * Sent to host and players in waiting lobby to notify that a new player has joined
 * @typedef {Object} PlayerJoinedMsg
 * @property {"PLAYER_JOINED"} type
 * @property {string} name - The name the player has chosen
 */

/**
 * Sent to host to tell that all players have joined and that game is ready to start
 * @typedef {Object} GameReadyMsg
 * @property {"GAME_READY"} type
 */

/**
 * Sent to player to update the cards in their hand
 * @typedef {Object} HandUpdate
 * @property {"HAND_UPDATE"} type
 * @property {(PotentialCard)[]} potentialCards - The players potential cards
 * @property {(ActionCard)[]} actionCards - The players action cards
 */

//TODO: Implement in client side, show player that their cards were played and remove them from hand
/**
 * Sent to the active player to tell them that their chosen cards have been successfully played
 * @typedef {Object} CardsPlayedMsg
 * @property {"CARDS_PLAYED"} type
 */

//TODO: Implement in client side, notify player that their cards couldn't be played
/**
 * Sent to the active player to tell them that their chosen cards couldn't be played
 * @typedef {Object} FailedToPlayMsg
 * @property {"FAILED_TO_PLAY"}
 */

//TODO: Implement in client side, tell player that their turn has ended and deactive buttons
/**
 * Sent to the active player to tell them that their turn has ended
 * @typedef {Object} EndTurnMsg
 * @property {"END_TURN"} type
 */

//TODO: Make it send to affected player and host, it only shows how to update board
// Does NOT: apply penalty
/**
 * Sent to opponent that active player chooses to tell them which penalty they have been given
 * @typedef {Object} PenaltyMsg
 * @property {"PENALTY"} type
 * @property {string} effect - The name of the effect
 */

//TODO: Implement in front end, so that host can update the board accordingly
/**
 * Sent to host so that it can display the newly applied penalty
 * @typedef {Object} DisplayPenaltyMsg
 * @property {"DISPLAY_PENALTY"} type
 * @property {Player} player - The player that has been given the penalty
 * @property {string} effect - The name of the effect
 */

//TODO: Implement in front end to show the player losing a life
/**
 * Sent to a player and host to tell them that the player has picked up a toxin card and lost 1 life
 * @typedef {Object} DamageMsg
 * @property {"DAMAGE"} type
 * @property {Player} player - The damaged player
 */

//TODO: Implement in front end to show the player has lost all lives
/**
 * Sent to a player and host to tell them that the player has lost all of their lives
 * @typedef {Object} KillMsg
 * @property {"KILL"} type
 * @property {Player} player - The player that has died
 */

//TODO: Implement on client side so that the game ends and the winner is announced
/**
 * Sent to all connected clients to notify that the game is over and which player won
 * @typedef {Object} GameEndMsg
 * @property {"GAME_END"} type
 * @property {Player} winner - The player that won the game
 */

//TODO: Implement in client side to let player choose if they want to use strong stimulus or not
/**
 * Sent to player in Hyperpolarization that is going to be affected by a skip asking if they want to use strong stimulus to counter
 * @typedef {Object} QueryStrongStimulusMsg
 * @property {"QUERY_STRONG_STIMULUS"} type
 */

/**
 * Sent to host to tell it to initialize a new player
 * @typedef {Object} AddNewPlayerMsg
 * @property {"ADD_NEW_PLAYER"} type
 * @property {player} player - The new player
 */

//TODO: Implement in frontend
/**
 * Sent to all connected clients at game start so that they have all the names of the players
 * @typedef {Object} PlayerNamesMsg
 * @property {"PLAYER_NAMES"} type
 * @property {(string)[]} playerNames - The names of all connected players
 */

// *** Messages sent from a player *** //

/**
 * Sent to server to tell them that the client wants to join as a player
 * @typedef {Object} JoinMsg
 * @property {"JOIN"} type
 */

/**
 * Sent to server to notify what the player's name is
 * @typedef {Object} NameChoiceMsg
 * @property {"NAME_CHOICE"} type
 * @property {string} name - The name chosen by the user
 */

/**
 * Sent to server to tell that the player has switched to hand screen and is ready to receive cards
 * @typedef {Object} PlayerHandReadyMsg
 * @property {"PLAYER_HAND_READY"} type
 */

/**
 * Sent to server to tell it which cards the player wants to play
 * @typedef {Object} PlayCardsMsg
 * @property {"PLAY_CARDS"} type
 * @property {[]} cards - The cards the player wants to play
 * @property {PotentialCard | null} jokerSelection - The chosen joker card, if one was played
 * @property {any} jokerCardId - The Id of the joker card???
 * @property {string | null} chosenOpponent - The name of the the opponent that is to be affected by a penalty card, if one has been played
 */

/**
 * Sent to server to tell it which cards the player wants to discard
 * @typedef {Object} DiscardCardsMsg
 * @property {"DISCARD_CARDS"} type
 * @property {[]} cards - The cards the player wants to discard
 */

//TODO: Implement on client side so that the message is sent to server
/**
 * Sent to server to tell it the player wants to end their turn
 * @typedef {Object} PlayerEndsTurnMsg
 * @property {"PLAYER_ENDS_TURN"} type
 */

//TODO: Implement on client side so that player's choice can be sent back to server
/**
 * Sent to server to tell it if the player chooses to use strong stimulus or not to counteract skip
 * @typedef {Object} PlayerStrongStimulusChoiceMsg
 * @property {"PLAYER_STRONG_STIMULUS_CHOICE"} type
 * @property {Boolean} choice - True if player wants to use strong stimulus, false otherwise
 */

/**
 * Sent to the host telling in which player should be moved and in which direction
 * @typedef {Object} MoveMsg
 * @property {"MOVE"} type
 * @property {player} player - The player the board should move
 * @property {Boolean} forward - True if the player should move forward on the board, false if player should move backwards
 */

// *** Messages sent from the host *** //

// Sent to server HOST
/**
 * Sent to server from the client choosing to be host
 * @typedef {Object} HostMsg
 * @property {"HOST"} type
 */

/**
 * Sent to server to tell it how many players the host has chosen
 * @typedef {Object} PlayerCountMsg
 * @property {"PLAYER_COUNT"} type
 * @property {number} count - The chosen amount of players
 */

/**
 * Sent to server to tell it to start the game
 * @typedef {Object} StartMsg
 * @property {"START"} type
 */

export {}