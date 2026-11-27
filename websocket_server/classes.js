import { type } from "os";

export let actionCards = [];
export let potentialCards = [];
export let actionCardsDiscard = [];
export let potentialCardsDiscard = [];

// Each element represents a stage (from Axon Hillock to Finish)
// The integer represents how many spaces are in a stage
const gameBoard = [0, 8, 4, 6, 6, 0, 19];

/**
 * Represents a connected player client
 * @classdesc Handles actions the player takes in game and actions against the player
 */
export class Player {
    /**
     * Creates an instance of Player
     * @param {number} playerNumber - In which position the player joined the game, determines their play order
     * @param {ws} ws - The client's WebSocket
     * @param {import("crypto").UUID} id - The UUID of the player
     * @param {function (UUID, Object): null} sendToPlayer - The function used to send to a player
     * @param {function (Object): null} sendToHost - The function used to send to the host
     * @param {function (Object): null} sendToAll - The function used to send to all connected clients
     */
    constructor(playerNumber, ws, id, sendToPlayer, sendToHost, sendToAll) {
        /** @type {string} */
        this.name = "";
        /** @type {ws} */
        this.socket = ws;
        /** @type {number} */
        this.playerNumber = playerNumber;
        /** @type {import("crypto").UUID} */
        this.playerId = id;
        /** @type {number} */
        this.currentStage = 0
        /** @type {number} */
        this.currentSpace = gameBoard[0];
        /** @type {number} */
        this.lives = 3;
        /** @type {boolean} */
        this.turn = false;
        /** @type {boolean} */
        this.skipNextTurn = false;
        /** @type {(ActionCard)[]} */
        this.actionCards = [];
        /** @type {(PotentialCard)[]} */
        this.potentialCards = [];
        /** @type {function (UUID, Object): null} */
        this.sendToPlayer = sendToPlayer;
        /** @type {function (Object): null} */
        this.sendToHost = sendToHost;
        /** @type {function (Object): null} */
        this.sendToAll = sendToAll;
    }

    set name(name) {
        this._name = name;
    }

    get name() {
        return this._name;
    }

    /**
     * WIP: Discards cards from the player's hand and addes them to discard pile
     * Need to make sure tat code is only run twice per turn for potential cards and once per turn for action cards, set up counter. Card discard only one at a time
     * @param {number} indexOfCard - The index of the card the player wants to discard
     * @param {string} cardType - The type of card the player wants to discard - action or potential
     * @returns
     */
    discard(indexOfCard, cardType){
        if (cardType == "potential"){
            const discardedCard = this.potentialCards.splice(indexOfCard,1);
            potentialCardsDiscard.push(discardedCard);
        }

        if (cardType == "action"){
            const discardedCard = this.actionCards.splice(indexOfCard,1);
            actionCardsDiscard.push(discardedCard);
        }
        return;
    }

    /**
     * WIP: Picks up cards to the player's hand and reshuffles the decks if they are empty
     * @param {function ([], []): null} shuffle - The function for shuffling the decks
     * @returns
     */
    pickup(shuffle) {
        /* Player picks up random cards from each card deck until they have 4 potential cards and 2 action cards. */
        while (this.potentialCards.length < 4) {
            if (potentialCards.length <= 0) {
                shuffle(potentialCardsDiscard, potentialCards);
            }
            this.potentialCards.push(potentialCards.pop());
        }
        while (this.actionCards.length < 2) {
            if (actionCards.length <= 0) {
                shuffle(actionCardsDiscard, actionCards);
            }
            const actionCard = actionCards.pop();
            if (actionCard.effect === "KILL") {
                this.applyToxin();
                //TODO: Are toxins added to discard or removed from game after use???
            } else {
                this.actionCards.push(actionCard);
            }
        }
    }

    /**
     * Help function to determine if the player has won
     * @returns {Boolean} - True if player won, false otherwise
     */
    playerWon() {
        if (this.currentSpace <= 0) {
            return true;
        } else {
            return false;
        }
    }

    /**
     * Move the player forward a specified amount of step, or until they reach the end of a stage, or they win the game
     * @param {number} numOfMoves - The number of moves forward to move the player
     * @returns
     */
    move(numOfMoves) {
        for (i = 0; i < numOfMoves; i++) {
            if (this.currentSpace > 0) {
                this.currentSpace--;

                this.sendToHost({
                    type: "MOVE",
                    player: this,
                    forward: true
                });
                if (this.currentStage === 6 && this.playerWon()) {
                    this.sendToAll({
                        type: "GAME_END",
                        winner: this
                    });
                    return;
                }
            }
        }
        return;
    }

    /**
     * Ends the player's turn
     * @returns
     */
    endTurn() {
        this.turn = false;
        return;
    }

    // IMPORTANT: playedCards MUST be array of card objects
    /**
     * Plays the cards that the player has selected
     * @param {(PotentialCard | ActionCard)[]} playedCards - The card(s) the player wants to play
     * @param {Player | null} opponent - The opponent the player wants to target, if they are choosing to attack another player
     * @param {Record<Number, string[][]>} ValidStageCombinations - All valid movement card combinations for each stage
     * @param {Record<Number, string[]>} ValidStagePenalites - All valid penalty cards for each stage
     * @param {PotentialCard|null} jokerSelection- The card the player wants the joker to be
     * @returns {boolean} Returns true if the cards were successfully played, false otherwise
     */
    playCards(playedCards, opponent, ValidStageCombinations, ValidStagePenalites,jokerSelection, ) {
        // Code flow:
        // Check if player on last space of current stage, if so check next stage's valid combos
        // Check if valid movement combo, if correct move appropriate steps
        // If not check if valid attack combo, if correct do stuff to opponent
        // If neither alert player they are wrong
        if (this.currentSpace <= 0) {
            this.currentStage++;
            this.currentSpace = gameBoard[this.currentStage];
        }

        const stageCombos = ValidStageCombinations[this.currentStage];
        if (!stageCombos) return false;

        let jokerIndex = -1;

        //Changes joker card to selected potential card
        if (jokerSelection){
            for(let i=0;i<playedCards.length;i++){

            if(playedCards[i].joker ){

                //Discards joker
                this.discard(i,"potential");

                //Changes the joker card to players selection
                playedCards[i] = jokerSelection;
                jokerIndex = i;
            }

        }
        }

        const isValidMovement = stageCombos.some(allowedCombo => {
            if (allowedCombo.length !== playedCards.length) return false;
            return allowedCombo.every(card => playedCards.includes(card));
        });


        if (isValidMovement) {
            const actionCard = playedCards.find(card => card instanceof ActionCard);
            if (actionCard && actionCard.cardName === "weak_stimulus") {
                this.move(1);
                this.endTurn();
            } else if (actionCard) {
                this.move(2);
            } else {
                this.move(1);
            }
        } else if (playedCards.length === 1 && playedCards[0] instanceof ActionCard) {
            const chosenOpponent = this.getOpponent(opponent);
            const penaltyCard = playedCards[0];
            if (this.checkOpponent(chosenOpponent, penaltyCard, ValidStagePenalites)) {
                this.sendToPlayer(chosenOpponent.id, {
                    type: "PENALTY",
                    effect: penaltyCard.effectName
                });
                this.sendToHost({
                    type: "DISPLAY_PENALTY",
                    player: chosenOpponent,
                    effect: penaltyCard.effectName
                });
                chosenOpponent.applyPenalty(penaltyCard);
            } else {
                return false;
            }
        } else {
            return false;
        }

        // Code should only reach here if the selected cards were able to be played successfully

        for(let i=0;i<playedCards.length;i++){

            if(playedCards[i] instanceof ActionCard){
                const index = this.actionCards.indexOf(playedCards[i])
                this.discard(index, "action");

            }else if(playedCards[i] instanceof PotentialCard){
                if (i !== jokerIndex){
                    const index = this.potentialCards.indexOf(playedCards[i])
                    this.discard(index, "potential");
                }

            }
        }

        return true;
    }

    /**
     * Gets the specified opponent
     * @param {string} opponentName - The name of the chosen opponent
     * @returns {Player} Returns the chosen player's Player object
     */
    getOpponent(opponentName) {
        return findPlayerByName(opponentName);
    }

    /**
     * Checks if the an opponent can be affected by the chosen penalty card
     * @param {Player} opponent - The opponent that the players wants to affect
     * @param {ActionCard} penaltyCard - The card the players wants to play against an opponent
     * @param {Record<Number, string[]>} ValidStagePenalites - All valid penalty cards for each stage
     * @returns {boolean} Returns true if the opponent can be affected by the penalty card, false otherwise
     */
    checkOpponent(opponent, penaltyCard, ValidStagePenalites) {
        const penalties = ValidStagePenalites[opponent.currentStage];
        const isValidPenalty = penalties.includes(penaltyCard);
        if (isValidPenalty) {
            return true;
        } else {
            return false;
        }
    }

    /**
     * Skips the player's next turn, query player if they are in Hyperpolarization
     * and have strong stimulus if they want to counteract the skip
     * @returns
     */
    skip() {
        // Check if player is in Hyperpolarization and has a strong stimulus card
        if (this.currentStage === 4 && this.potentialCards.find(card => card.cardName === "strong_stimulus")) {
            this.sendToPlayer(this.playerId, {
                type: "QUERY_STRONG_STIMULUS"
            });
            return;
        } else {
            this.skipNextTurn = true;
            return;
        }
    }

    /**
     * Helper function for if player is in Hyperpolarization and has strong stimulus
     * @param {Boolean} choice
     * @returns
     */
    strongStimulusChoice(choice) {
        if(!choice) {
            this.skipNextTurn = true;
            return;
        } else {
            this.discard(this.potentialCards.findIndex(card => card.name === "strong_stimulus"));
            return;
        }
    }

    /**
     * Moves the player back 12 space, unless player is already in first space of a stage
     * @returns
     */
    back() {
        const lengthOfCurrentStage = gameBoard[this.currentStage];
        for (i = 0; i < 2; i++) {
            if (this.currentSpace < lengthOfCurrentStage) {
            this.sendToHost({
                type: "MOVE",
                player: this,
                forward: false
            });
            this.currentSpace++;
            }
        }
        return;
    }

    /**
     * Apply the given penalty to the player, unless the player can use a Strong Stimulus to negate it
     * @param {ActionCard} penaltyCard - The penalty card affecting the player
     * @returns {boolean} True if the player was successfully affected, false otherwise
     */
    applyPenalty(penaltyCard) {
        //Code flow:
        // First check if player is in Hyperpolarization
        // If yes, use Strong Stimulus if possible
        // Otherwise apply either skip or back penalty
        const effect = penaltyCard.effectName;
        switch (effect) {
            case "SKIP":
                this.skip();
                return true;
            case "BACK":
                this.back();
                return true;
            default:
                return false;
        }
    }

    /**
     * Helper function to apply the toxin effect and either remove a life or kill a player
     * @returns
     */
    applyToxin() {
        this.lives--;
        if (this.lives <= 0) {
            this.sendToPlayer(this.playerId, {
                type: "KILL",
                player: this
            });
            this.sendToHost({
                type: "KILL",
                player: this
            });
        } else {
            this.sendToPlayer(this.playerId, {
                type: "DAMAGE",
                player: this
            });
            this.sendToHost({
                type: "DAMAGE",
                player: this
            });
        }
    }


}

/**
 * Represents an action card
 * @classdesc Stores the different properties of an action card
 */
export class ActionCard {
    /**
     * Creates an instance of ActionCard
     * @param {string} cardName - The name of the card
     * @param {string} effectName - The name of the effect that the card has
     * @param {string} cardUrl - The URL to the card's svg
     */
    constructor(cardName, effectName, cardUrl) {
        /** @type {string} */
        this.cardName = cardName;
        /** @type {string} */
        this.effectName = effectName;
        /** @type {string} */
        this.cardUrl = cardUrl;
    }
}

/**
 * Represents a potential card
 * @classdesc Stores the different properties of a potential card
 */
export class PotentialCard {
    /**
     * Creates an instance of a potential card
     * @param {string} cardName - The name of the card
     * @param {boolean} joker - True if the card can be used as a joker, false otherwise
     * @param {string} cardUrl - The URL to the card's svg
     */
    constructor(cardName, joker, cardUrl) {
        /** @type {string} */
        this.cardName = cardName;
        /** @type {boolean} */
        this.joker = joker;
        /** @type {string} */
        this.cardUrl= cardUrl;
    }
}