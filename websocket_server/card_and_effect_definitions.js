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
    6: ["narrow_axon", "demyelinated_axon"],
    7: []
};

export const ActionCardDefinitions = [
    {name: "tetrodotoxin",        effect: "KILL",    url: "/cards/toxin.svg",               count: 6},
    {name: "caffeine",            effect: "BOOST",   url: "/cards/caffeine.svg",            count: 8},
    {name: "alcohol",             effect: "BACK",    url: "/cards/alcohol.svg",             count: 8},
    {name: "large_axon",          effect: "BOOST",   url: "/cards/large_axon.svg",          count: 9},
    {name: "narrow_axon",         effect: "SKIP",    url: "/cards/narrow_axon.svg",         count: 4},
    {name: "myelinated_axon",     effect: "BOOST",   url: "/cards/myelinated_axon.svg",     count: 9},
    {name: "demyelinated_axon",   effect: "SKIP",    url: "/cards/demyelinated.svg",        count: 4},
    {name: "weak_stimulus",       effect: "STIMULI", url: "/cards/weak_stimulus.svg",       count: 6},
    {name: "absolute_refractory", effect: "SKIP",    url: "/cards/absolute_refractory.svg", count: 4},
    {name: "relative_refractory", effect: "SKIP",    url: "/cards/relative_refractory.svg", count: 4},
]

export const PotentialCardDefinitions = [
    {name: "propagation",     joker: true,  url: "/cards/propagation.svg",     count: 24},
    {name: "strong_stimulus", joker: true,  url: "/cards/strong_stimulus.svg", count: 12},
    {name: "na_open",         joker: false, url: "/cards/na_open.svg",         count: 18},
    {name: "na_closed",       joker: false, url: "/cards/na_closed.svg",       count: 14},
    {name: "na_inactive",     joker: false, url: "/cards/na_inactive.svg",     count: 14},
    {name: "k_open",          joker: false, url: "/cards/k_open.svg",          count: 26},
    {name: "k_closed",        joker: false, url: "/cards/k_closed.svg",        count: 14},

]