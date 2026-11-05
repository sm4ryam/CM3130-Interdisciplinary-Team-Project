let actionCards = [];
let potentialCards = [];

export function shuffleDeck(deck) {
    return; //TODO: Shuffle the decks
}

export class Player {
    constructor(playerNumber, ws) {
        this.name = "";
        this.socket = ws;
        this.playerNumber = playerNumber;
        this.currentSpace = 0; //TODO: Is this the starting space???
        this.playerStage = 1;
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

    checkStage() {
        return; //TODO
    }

    getOpponent() {
        return; // TODO
    }

    checkStageOpponent() {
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