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