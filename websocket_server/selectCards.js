import {actionCards, potentialCards,actionCardsDiscard,potentialCardsDiscard} from "./classes.js";

const maxCards = 2; // Define the maximum number of cards allowed
const maxPotentialDiscards = 2; // Define the maximum number of potential cards allowed
const maxActions = 2; // Define the maximum number of actions allowed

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