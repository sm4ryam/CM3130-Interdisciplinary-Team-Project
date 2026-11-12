import { ActionCard, PotentialCard } from "./classes.js";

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

export const ActionCardDefinitions = [
    {name: "tetrodotoxin",        effect: "KILL",    count: 6},
    {name: "caffeine",            effect: "BOOST",   count: 8},
    {name: "alcohol",             effect: "BACK",    count: 8},
    {name: "large_axon",          effect: "BOOST",   count: 9},
    {name: "narrow_axon",         effect: "SKIP",    count: 4},
    {name: "myelinated_axon",     effect: "BOOST",   count: 9},
    {name: "demyelinated_axon",   effect: "SKIP",    count: 4},
    {name: "weak_stimulus",       effect: "STIMULI", count: 6},
    {name: "absolute_refractory", effect: "SKIP",    count: 4},
    {name: "relative_refractory", effect: "SKIP",    count: 4},
]

export const PotentialCardDefinitions = [
    {name: "propagation",     joker: false, count: 24},
    {name: "strong_stimulus", joker: true,  count: 12},
    {name: "na_open",         joker: false, count: 18},
    {name: "na_closed",       joker: false, count: 14},
    {name: "na_inactive",     joker: false, count: 14},
    {name: "k_open",          joker: false, count: 26},
    {name: "k_closed",        joker: false, count: 14},

]