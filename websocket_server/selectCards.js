import {actionCards, potentialCards,actionCardsDiscard,potentialCardsDiscard} from "./classes.js";

const maxCards = 2; // Define the maximum number of cards allowed
const maxPotentialDiscards = 2; // Define the maximum number of potential cards allowed
const maxActions = 1; // Define the maximum number of actions allowed

/**remove card from player and add to discard pile */
function discardCard(player, card) {
    if(card instanceof ActionCard) {
        const index = player.actionCards.indexOf(card);
        player.actionCards.splice(index, 1);
        actionCardsDiscard.push(card);
    } else if(card instanceof PotentialCard) {
        const index = player.potentialCards.indexOf(card);
        player.potentialCards.splice(index, 1);
        potentialCardsDiscard.push(card);
    }
}

/**choose card for the space player is about to enter.stage 0=start*/
function stageToEnter(player) {
    if (player.currentStage === 0) return 0;
    if (player.currentSpace <= 0) return player.currentStage + 1;
    return player.currentStage;
}

/**move player forward*/ 
function moveForward(player, steps) {
    for (let i = 0; i < steps; i++) {
        if (player.currentSpace > 0) {
            player.currentSpace--;
            player.sendToHost({ type: "MOVE", player: player, forward: true });
            if (player.currentStage === 6 && player.currentSpace <= 0) {
                player.sendToAll({ type: "GAME_END", winner: player });
                return;
            }
        }
    }
}
/**move back */
function moveBack(player, steps) {
    for (let i = 0; i < steps; i++) {
        if (player.currentSpace < 6) {
            player.currentSpace++;
            player.sendToHost({ type: "MOVE", player: player, forward: false });
        }
    }
}

function doMovement(player, cards) {
    const actionCard = cards.find(card => card instanceof ActionCard);
 
    // start game
    if (stageToEnter(player) === 0) {
        player.currentStage = 1;
        player.currentSpace = gameBoard[1];
        player.sendToHost({ type: "MOVE", player: player, forward: true });
        if (actionCard) player.endTurn(); // weak stimulus: no more moves this turn
        return;
    }
    //next stage
    if (player.currentSpace <= 0) {
        player.currentStage++;
        player.currentSpace = gameBoard[player.currentStage];
    }
    moveForward(player, actionCard ? 2 : 1);/**action card-move two spaces rather than 1 */
}
//**attacks
function checkAttack(player, card, targetName, players, ValidStagePenalites) {
    const opponent = players.find(p => p.name === targetName);
    if (!opponent) return "Choose which other player to play this card against.";
    if (opponent.playerId === player.playerId) return "You must choose another player.";
    if (opponent.lives <= 0) return "That player has been eliminated.";
 
    // startsWith so that "demyelinated" in the table also matches the card "demyelinated_axon"
    const allowed = ValidStagePenalites[opponent.currentStage] || [];
    if (!allowed.some(name => card.cardName.startsWith(name))) {
        return "That card cannot be played against a player at this stage.";
    }
    // alcohol only works on a player who has not reached threshold yet
    if (card.cardName === "alcohol" && opponent.currentSpace <= 0) {
        return "That player has already reached threshold.";
    }
    // skip cards do not  stack- only one pending skip per player
    if (card.effectName === "SKIP" && opponent.skipNextTurn) {
        return "That player is already going to skip a turn.";
    }
    return opponent;
}


function doAttack(player, card, opponent) {
    player.sendToPlayer(opponent.playerId, { type: "PENALTY", effect: card.effectName });
    player.sendToHost({ type: "DISPLAY_PENALTY", player: opponent, effect: card.effectName });
    if (card.effectName === "BACK") {
        moveBack(opponent);
    } else {
        opponent.skip();
    }
}

export function startTurn(player) {
    player.potentialDiscards = 0;
    player.actionDiscards = 0;
}
 
export function handleDiscard(player, msg) {
    if (!player.turn) return false;
 
    const isPotential = msg.cardType === "potential";
    const hand = isPotential ? player.potentialCards : player.actionCards;
    const used = (isPotential ? player.potentialDiscards : player.actionDiscards) || 0;
    const limit = isPotential ? 2 : 1;
 
    if (!hand[msg.index]) return false;
    if (used >= limit) return false;
 
    discardCard(player, hand[msg.index]);
    if (isPotential) {
        player.potentialDiscards = used + 1;
    } else {
        player.actionDiscards = used + 1;
    }
    return true;
}