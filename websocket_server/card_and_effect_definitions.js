import { ActionCard, PotentialCard } from "./classes.js";

//TODO: Probably remove this
export const ActionCardEffects = {
    STIMULI: {
        effect: 1
    },
        //TODO: Should strong stimuli be moved to action card?,

    BOOST: {
        effect: 2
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


/**
 * All valid movement combinations for each stage
 * @type {Record<number, string[][]>}
 */
export const ValidStageCombinations = {
    0: [
        ["weak_stimulus"],
        ["strong_stimulus"]
    ],
    1: [
        ["na_open"],
        ["caffeine"]
    ],
    2: [
        ["na_open", "k_closed"],

    ],
    3: [
        ["na_inactive", "k_open"]
    ],
    4: [
        ["na_closed", "k_open"]
    ],
    5: [
        ["na_closed", "k_closed"]
    ],
    6: [
        ["propagation"],
        ["propagation", "large_axon"],
        ["propagation", "myelinated_axon"]
    ]
}

/**
 * All valid penalty cards for each stage
 * @type {Record<number, string[]>}
 */
export const ValidStagePenalites = {
    0: [],
    1: ["alcohol"],
    2: ["absolute_refractory"],
    3: ["absolute_refractory"],
    4: ["relative_refractory"],
    5: [],
    6: ["narrow_axon", "demyelinated"],
    7: []
};

//TODO: Probably remove array
/**
 * Array of all available action cards
 * @type {(ActionCard)[]}
 */
export const ActionCardDefinitions = [
    new ActionCard("weak_stimulus", [0], "STIMULI"),
    new ActionCard("caffeine", [1], "BOOST"),
    new ActionCard("alcohol", [1], "BACK"),
    new ActionCard("large_axon", [6], "BOOST"),
    new ActionCard("myelinated_axon", [6], "BOOST"),
    new ActionCard("narrow_axon", [6], "SKIP"),
    new ActionCard("demyelinated", [6], "SKIP"),
    new ActionCard("absolute_refractory", [2, 3], "SKIP"),
    new ActionCard("relative_refractory", [4], "SKIP"),
    new ActionCard("tetrodotoxin", [1, 2, 3, 4, 5, 6, 7], "KILL")
];

//TODO: Probably remove array
/**
 * Array of all available potential cards
 * @type {(PotentialCard)[]}
 */
export const PotentialCardDefinitions = [
    new PotentialCard("k_open", [3, 4], false),
    new PotentialCard("k_closed", [2, 5], false),
    new PotentialCard("na_open", [1, 2], false),
    new PotentialCard("na_inactive", [3], false),
    new PotentialCard("na_closed", [4, 5], false),
    new PotentialCard("propagation", [6], true),
    new PotentialCard("strong_stimulus", [0], true)
];