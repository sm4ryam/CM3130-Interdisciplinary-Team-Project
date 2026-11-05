import { ActionCard, PotentialCard } from "./classes.js";

export const ActionCardEffects = {
    STIMULI: () => {
        return; //TODO: Move player from start
        //TODO: Should strong stimuli be moved to action card???
    },

    BOOST: () => {
        return; //TODO: Move player 2 steps forward
    },

    BACK: () => {
        return; //TODO: Let player choose an opponent to move 2 steps backward
    },

    SKIP: () => {
        return; //TODO: Let player choose opponent to skip turn
    },

    KILL: () => {
        return; //TODO: When player picks this card up, decrement lives counter, discard and pick up new card
    }
}

export const ActionCardDefinitions = [
    new ActionCard("weak_stimulus", [1], "STIMULI"),
    new ActionCard("caffeine", [2], "BOOST"),
    new ActionCard("alcohol", [2], "BACK"),
    new ActionCard("large_axon", [7], "BOOST"),
    new ActionCard("myelinated_axon", [7], "BOOST"),
    new ActionCard("narrow_axon", [7], "SKIP"),
    new ActionCard("demyelinated", [7], "SKIP"),
    new ActionCard("absolute_refractory", [3, 4], "SKIP"),
    new ActionCard("relative_refractory", [5], "SKIP"),
    new ActionCard("tetrodotoxin", [1, 2, 3, 4, 5, 6, 7], "KILL")
];

export const PotentialCardDefinitions = [
    new PotentialCard("k_open", [4, 5], false),
    new PotentialCard("k_closed", [3, 6], false),
    new PotentialCard("na_open", [2], false),
    new PotentialCard("na_inactive", [4], false),
    new PotentialCard("na_closed", [5, 6], false),
    new PotentialCard("propagation", [7], true),
    new PotentialCard("strong_stimulus", [1], true)
];