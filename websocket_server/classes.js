let actionCards = [];
let potentialCards = [];

// Each element represents a stage (from Axon Hillock to Finish)
// The integer represents how many spaces are in a stage
const gameBoard = [0, 8, 4, 6, 6, 0, 18, 0];

export function shuffleDeck(deck) {
    return; //TODO: Shuffle the decks
}

export class Player {
    constructor(playerNumber, ws, id) {
        this.name = "";
        this.socket = ws;
        this.playerNumber = playerNumber;
        this.playerId = id;
        this.currentStage = 0
        this.currentSpace = gameBoard[0];
        this.lives = 3;
        this.turn = false;
        this.actionCards = [];
        this.potentialCards = [];
    }

    set name(name) {
        this._name = name;
    }

    get name() {
        return this._name;
    }

    discard(){
        return; //TODO
    }

    pickup() {
        return; //TODO
    }

    move(numOfMoves) {
        for (i = 0; i < numOfMoves; i++) {
            if (this.currentSpace > 0) {
                this.currentSpace--;
            }
        }
        return;
    }

    endTurn() {
        this.turn = false;
        return;
    }

    // IMPORTANT: playedCards MUST be array of card objects
    playCards(playedCards, opponent, ValidStageCombinations, ValidStagePenalites, sendToPlayer) {
        //TODO
        // Code flow:
        // Check if player on last space of current stage, if so check next stage's valid combos
        // Check if valid movement combo, if correct move appropriate steps
        // If not check if valid attack combo, if correct do stuff to opponent
        // If neither alert player they are wrong
        let nextStage;
        if (this.currentSpace <= 0) {
            nextStage++;
        } else {
            nextStage = this.currentStage;
        }
        const stageCombos = ValidStageCombinations[nextStage];
        if (!stageCombos) return false;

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
                sendToPlayer(chosenOpponent.id, {
                    type: "PENALTY",
                    effect: penaltyCard.effectName
                });
            } else {
                return false;
            }
        } else {
            return false;
        }

        // Code should only reach here if the selected cards were able to be played successfully
        this.discard(playedCards);
        return true;
    }

    // Helper function that returns a player's selected opponent Player object
    getOpponent(opponentName) {
        return findPlayerByName(opponentName);
    }

    // Check if penalty can be applied to selected opponent
    checkOpponent(opponent, penaltyCard, ValidStagePenalites) {
        const penalties = ValidStagePenalites[opponent.currentStage];
        const isValidPenalty = penalties.includes(penaltyCard);
        if (isValidPenalty) {
            return true;
        } else {
            return false;
        }
    }

    // If opponent has selected the player, apply the correct penalty
    applyPenalty(penaltyCard) {
        //Code flow:
        //TODO: Should it ask the player if they want to use a Strong Stimulus or automatically use it???
        // First check if player is in Hyperpolarization
        // If yes, use Strong Stimulus if possible
        // Otherwise apply either skip or back penalty
        return; //TODO
    }
}

export class ActionCard {
    constructor(cardName, cardStage, effectName) {
        this.cardName = cardName;
        this.cardStage = cardStage;
        this.effectName = effectName;
    }
}

export class PotentialCard {
    constructor(cardName, cardStage, joker) {
        this.cardName = cardName;
        this.cardStage = cardStage;
        this.joker = joker;
    }
}