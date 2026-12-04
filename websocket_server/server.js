import { WebSocketServer, WebSocket } from 'ws';
import { createServer } from 'http';
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';
import crypto from "crypto";
import { Player, actionCards, potentialCards, actionCardsDiscard, potentialCardsDiscard, ActionCard, PotentialCard } from './classes.js';
import { ActionCardDefinitions, PotentialCardDefinitions, ValidStageCombinations, ValidStagePenalites } from './card_and_effect_definitions.js';
import os, { type } from "node:os";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const connectedPlayers = new Map();
let hostId;
let readyToJoin = false;
let playerCountMax = 0;
let playerCountCurr = 0;
let playerCountReady = 0;

// *** Functions for sending messages *** //

/**
 * Send a message object to all connected clients in the form of a JSON object
 * @param {object} messageObject - The message to be sent
 * @param {string} host - The ID of the host
 * @param {Map<string, Player} players - A map of all connected players
 */
function sendToAll(messageObject, host, players) {
  const jsonString = JSON.stringify(messageObject);

  sendToHost(messageObject, host);
  sendToAllPlayers(messageObject, players);
}

/**
 * Send a message object to all connecteed players in the form of a JSON object
 * @param {object} messageObject - The message to be sent
 * @param {Map<string, Player} players - A map of all connected players
 */
function sendToAllPlayers(messageObject, players) {
  const jsonString = JSON.stringify(messageObject);

  players.forEach(function each(player) {
    if (player && player.socket.readyState === WebSocket.OPEN) {
      player.socket.send(jsonString);
    }
  })
}

/**
 * Send a message object to a specified player in the form of a JSON object
 * @param {import('crypto').UUID} targetId - The UUID of the target player
 * @param {object} messageObject - The message to be sent
 * @param {Map<string, Player} players - A map of all connected players
 */
export function sendToPlayer(targetId, messageObject, players) {
  const targetPlayer = players.get(targetId);

  if (targetPlayer && targetPlayer.socket.readyState === WebSocket.OPEN) {
    targetPlayer.socket.send(JSON.stringify(messageObject));
  } else {
    console.log(`Player ${targetId} is not connected`);
  }
}

/**
 * Send a message object to the connected host client in the form of a JSON object
 * @param {object} messageObject - The message to be sent
 * @param {string} host - The ID of the host
 */
function sendToHost(messageObject, host) {
  if (host && host.readyState === WebSocket.OPEN) {
    host.send(JSON.stringify(messageObject));
  } else {
    console.log(`Host ${host.id} is not connected`)
  }
}

/**
 * Find a connected player using their name
 * @param {string} playerName - The name of the player that is to be found
 * @param {Map<string, Player} players - A map of all connected players
 * @returns {Player} - The player that was being searched
 */
export function findPlayerByName(playerName, players) {
  return [...players.values()].find(player => player.name === playerName);
}

// *** Functions for sending messages ends here *** //

// *** Gameplay functions *** //

/**
 * This function uses the Fisher-Yates shuffle algorithm.
 * Shuffles a copy of the input card deck from an array and stacks it.
 * @param {[]} deckToShuffle - a card deck array to copy, used to shuffle a new deck
 * @param {[]} emptyDeck - an empty array to be randomly populated by cards from deckToShuffle
 *
 */
function shuffle(deckToShuffle, emptyDeck) {
    const deckCopy = [...deckToShuffle];

    for (let i = deckCopy.length; i > 0; i--) {
        let random_index = (Math.floor(Math.random() * i));
        emptyDeck.push(deckCopy[random_index]);
        deckCopy.splice(random_index, 1);
    }
}

function createNewDecks(actionCardDefinitions, potentialCardDefinitions, actionCardDeck, PotentialCardDeck) {
  const startingActionDeck = [];
  const startingPotentialDeck = [];

  for (let i = 0; i < actionCardDefinitions.length; i++) {
    const actionCardToAdd = actionCardDefinitions[i];
    for (let j = 0; j < actionCardToAdd.count; j++) {
      startingActionDeck.push(new ActionCard(actionCardToAdd.name, actionCardToAdd.effect, actionCardToAdd.url));
    }
  }
  shuffle(startingActionDeck, actionCardDeck);

  for (let i = 0; i < potentialCardDefinitions.length; i++) {
    const potentialCardToAdd = potentialCardDefinitions[i];
    for (let j = 0; j < potentialCardToAdd.count; j++) {
      startingPotentialDeck.push(new PotentialCard(potentialCardToAdd.name, potentialCardToAdd.joker, potentialCardToAdd.url));
    }
  }
  shuffle(startingPotentialDeck, PotentialCardDeck);
}

function pickNextPlayer(currentPlayer) {
  const players = [...connectedPlayers.keys()];

  const idx = players.indexOf(currentPlayer.playerId);
  const nextPlayerId = players[(idx + 1) % players.length];
  const nextPlayer = connectedPlayers.get(nextPlayerId);

  if (nextPlayer.lives <= 0) {
    pickNextPlayer(nextPlayer);
  } else if (nextPlayer.skipNextTurn) {
    sendToHost({ type: "TURN_SKIPPED" }, hostId);
    sendToPlayer(nextPlayer.playerId, {
      type: "TURN_SKIPPED"
    }, connectedPlayers);
    nextPlayer.skipNextTurn = false;
    pickNextPlayer(nextPlayer);
  } else {
    nextPlayer.turn = true;
    sendToPlayer(nextPlayer.playerId, {
      type: "PLAYERS_TURN",
      name: nextPlayer.name
    }, connectedPlayers);
  }
}

function startGame() {
  createNewDecks(ActionCardDefinitions, PotentialCardDefinitions, actionCards, potentialCards);
  const firstPlayer = connectedPlayers.values().next().value;
  firstPlayer.turn = true;
  sendToPlayer(firstPlayer.playerId, {
    type: "PLAYERS_TURN",
    name: firstPlayer.name
  }, connectedPlayers);
}

// *** Gameplay functions end here *** //

const mimeTypes = {
  ".html": "text/html",
  ".svg": "image/svg+xml"
};

// 1. Create a basic Web Server to serve the HTML page to clientr
const server = createServer((req, res) => {
  const requestedFile = req.url === "/" ? "home.html" : req.url;
  const baseDir = path.join(__dirname, "../websocket_client");
  const filePath = path.join(baseDir, requestedFile);

  if (!filePath.startsWith(baseDir)) {
    res.writeHead(403);
    res.end("Access denied");
    return;
  }

  const ext = path.extname(filePath).toLocaleLowerCase();
  const contentType = mimeTypes[ext] || "application/octet-stream";

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === "ENOENT") {
        console.log(`404 Missing: req.url="${req.url}" -> resolved="${filePath}"`);
        res.writeHead(404);
        res.end("File not found ");
      } else {
        res.writeHead(500);
        res.end(`Server error: ${err.code}`);
      }
      return;
    }

    res.writeHead(200, { "Content-Type": contentType});
    res.end(content);
    });
});

// 2. Attach WebSocket server to the Web Server
const wss = new WebSocketServer({ server });

wss.on("connection", (ws) => {
  const clientId = crypto.randomUUID();
  ws.id = clientId;

  console.log(`New client connected with ID: ${ws.id}`);
  ws.send(JSON.stringify({
    type: "WELCOME",
    message: "Connection successful!"
  }));

  ws.on("message", (event) => {

    let message;

    try {
      message = JSON.parse(event);
    } catch (error) {
      console.error("Recieved invalid JSON from client", event.toString());
      return;
    }

    console.log("Received: ", message.type);

    if (message.type === "HOST") {

      if (hostId) {
        console.log(`Client ${ws.id} tried to be host, but host already exists.`);
        const hostConnectedError = JSON.stringify({
          type: "ERROR",
          message: "Cannot have multiple hosts, please join as player"
        });
        ws.send(hostConnectedError);
        return;
      }

      const hostIdTemp = ws.id;
      hostId =  Array.from(wss.clients).find(client => client.id === hostIdTemp);

      console.log(`Client ${ws.id} has been assiged role of host`);

      ws.send(JSON.stringify({
        type: "SHOW_SCREEN",
        screen: "host-setup"
      }));

    } else if (message.type === "JOIN") {

      if (!hostId) {
        console.log(`Client ${ws.id} tried to join without a host`);
        const noHostConnectedError = JSON.stringify({
          type: "ERROR",
          message: "Cannot join because there is no host, please host first"
        });
        ws.send(noHostConnectedError);
        return;
      }

      if (!readyToJoin) {
        console.log(`Client ${ws.id} tried to join before host has chosen player count`);
        const noPlayerCountError = JSON.stringify({
          type: "ERROR",
          message: "Cannot join before host has chosen the player count"
        })
        ws.send(noPlayerCountError);
        return;
      }

      if(playerCountCurr >= playerCountMax) {
        console.log(`Client ${ws.id} tried to join full lobby`);
        const fullLobbyError = JSON.stringify({
          type: "ERROR",
          message: "Cannot join because the lobby is full"
        });
        ws.send(fullLobbyError);
        return;
      }

      const player = new Player(playerCountCurr, ws, ws.id, sendToPlayer, sendToHost, sendToAll, findPlayerByName);
      connectedPlayers.set(ws.id, player);
      playerCountCurr++;
      console.log(`Client ${ws.id} has been assiged role of player`);

      ws.send(JSON.stringify({
        type: "SHOW_SCREEN",
        screen: "player-setup"
      }));
      sendToHost({
        type: "ADD_NEW_PLAYER",
        player: player
      }, hostId);

    } else if (message.type === "PLAYER_COUNT") {
      playerCountMax = message.count;
      readyToJoin = true;
      console.log(`Host ${ws.id} has choosen max player count: ${message.count}`);

      ws.send(JSON.stringify({
        type: "SHOW_SCREEN",
        screen: "waiting-lobby"
      }));

    } else if (message.type === "NAME_CHOICE") {
      const player = connectedPlayers.get(ws.id);
      if (player.name) return;
      player.name = message.name;
      console.log(`Client ${ws.id} has chosen the name: ${message.name}`);

      sendToAll({
        type: "PLAYER_JOINED",
        name: message.name
      }, hostId, connectedPlayers);

      playerCountReady++;

      if (playerCountReady == playerCountMax) {
        console.log("All players joined, game ready to be started");
        sendToHost({
          type: "GAME_READY"
        }, hostId);
        connectedPlayers.forEach(player => {
          player.host = hostId;
          player.players = connectedPlayers;
        });
      }
    } else if (message.type === "START") {
      console.log("Initializing game");
      sendToHost({
        type: "SHOW_SCREEN",
        screen: "game-board"
      }, hostId);
      sendToAllPlayers({
        type: "SHOW_SCREEN",
        screen: "player-hand"
      }, connectedPlayers);
      const playerNames = [...connectedPlayers.values()].map(player => player.name);
      sendToAll({
        type: "PLAYER_NAMES",
        playerNames: playerNames
      }, hostId, connectedPlayers);
      startGame();
    } else if (message.type === "PLAYER_HAND_READY") {

      connectedPlayers.forEach(player => {
      player.pickup(shuffle);

      sendToPlayer(player.playerId, {
        type: "HAND_UPDATE",
        potentialCards: player.potentialCards,
        actionCards: player.actionCards
      }, connectedPlayers);
        });
    } else if (message.type === "PLAY_CARDS") {
      console.log("PLAY_CARDS message:", JSON.stringify(message));
      const player = connectedPlayers.get(ws.id);
      const hand = [...player.potentialCards, ...player.actionCards];
      const cards = message.cards.map(c => hand.find(h => h.id === c.id)).filter(Boolean);

      if (cards.length !== message.cards.length) {
        sendToPlayer(player.playerId, { type: "FAILED_TO_PLAY"}, connectedPlayers);
        return;
      }

      const sucessfullyPlayed = player.playCards(cards, message.opponent,
                                                ValidStageCombinations, ValidStagePenalites,
                                                 message.jokerSelection);
      if (sucessfullyPlayed) {
        console.log("Cards played successfully");
        sendToPlayer(player.playerId, {
          type: "CARDS_PLAYED"}, connectedPlayers);
      } else {
        console.log("Failed to play cards");
        sendToPlayer(player.playerId, {
          type: "FAILED_TO_PLAY"
        }, connectedPlayers);
      }
      if (player.turn === false) {
        sendToPlayer(player.playerId, {
          type: "END_TURN"
        }, connectedPlayers);
        pickNextPlayer(player);
      }
    } else if (message.type === "DISCARD_CARDS") {
      const player = connectedPlayers.get(ws.id);
      console.log(message.cards);
      let hand = null
      for (const card of message.cards) {
        if (card.type === "potential") {
          hand = player.potentialCards;
        } else if (card.type === "action") {
          hand = player.actionCards;
        }
        const cardi = hand.findIndex(c => c.id === card.id);
        player.discard(cardi, card.type)
      }
      player.pickup(shuffle);
    } else if (message.type === "PLAYER_ENDS_TURN") {
      const player = connectedPlayers.get(ws.id);
      player.pickup(shuffle);
      sendToPlayer(player.playerId, {
        type: "HAND_UPDATE",
        potentialCards: player.potentialCards,
        actionCards: player.actionCards
      }, connectedPlayers);
      sendToPlayer(player.playerId, {
        type: "END_TURN"
      }, connectedPlayers);
      player.endTurn();
      pickNextPlayer(player);
    } else if (message.type === "PLAYER_STRONG_STIMULUS_CHOICE") {
      const player = connectedPlayers.get(ws.id);
      player.strongStimulusChoice(message.choice);

    } else {
      console.log("Unknown message");
    }
  });
});

// Server function
function getIPv4() {
  const interfaces = os.networkInterfaces();

  const preferredNames = ["eth0", "en0", "ens3", "ensp0s3"];

  for (const name of preferredNames) {
    const iface = interfaces[name];
    if (iface) {
      for (const addr of iface) {
        if (addr.family === "IPv4" && !addr.internal) {
          return addr.address;;
        }
      }
    }
  }

  for (const iface of Object.values(interfaces)) {
    for (const addr of iface) {
      if (addr.family === "IPv4" && !addr.internal) {
        return addr.address;
      }
    }
  }

  return "127.0.0.1";
}

// 3. Start listening on port 8080 for ALL devices on the network
const PORT = process.env.PORT || 8080;

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Open this URL on your phone's browser: http://${getIPv4()}:8080`);
  });

/* ws.on("message", (message) => {
    // Convert Buffer to string
    const msgString = message.toString();
    console.log("Received:", msgString);

    if (msgString === "hi") {
      ws.send("Hello");
    } else if (msgString === "bye") {
      ws.send("Goodbye");
    } else {
      ws.send(`Your message: ${msgString}`);
    }
  }); */
