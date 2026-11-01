import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';
import crypto from "crypto";
import { type } from 'os';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const connectedClients = new Map();
let hasHost = false;
let readyToJoin = false;
let playerCountMax = 0;
let playerCountCurr = 0;

// 1. Create a basic Web Server to serve the HTML page to your phone
const server = createServer((req, res) => {
  let filePath;

  if (req.url === "/") {
    filePath = path.join(__dirname, "../websocket_client/home.html");
  } else if (req.url === "/host.html") {
    filePath = path.join(__dirname, "../websocket_client/host.html");
  } else if (req.url === "/player.html") {
    filePath = path.join(__dirname, "../websocket_client/player.html");
  } else {
    res.writeHead(404);
    res.end("Page not found");
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500);
      res.end(`Error loading ${req.url}`);
      return;
      }
    res.writeHead(200, { "content-type": "text/html"});
    res.end(content);
    });
});

// 2. Attach your WebSocket server to the Web Server
const wss = new WebSocketServer({ server });

wss.on("connection", (ws) => {
  const clientId = crypto.randomUUID();
  ws.id = clientId;

  connectedClients.set(clientId, {
    socket: ws,
    role: "unknown",
  });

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

      if (hasHost) {
        console.log(`Client ${ws.id} tried to be host, but host already exists.`);
        const hostConnectedError = JSON.stringify({
          type: "ERROR",
          message: "Cannot have multiple hosts, please join as player"
        });
        ws.send(hostConnectedError);
        return;
      }

      hasHost = true;

      const client = connectedClients.get(ws.id);
      client.role = "host";
      console.log(`Client ${ws.id} has been assiged role of host`);

      ws.send(JSON.stringify({
        type: "SHOW_SCREEN",
        screen: "host-setup"
      }));

    } else if (message.type === "JOIN") {

      if(!hasHost) {
        console.log(`Client ${ws.id} tried to join without a host`);
        const noHostConnectedError = JSON.stringify({
          type: "ERROR",
          message: "Cannot join because there is no host, please host first"
        });
        ws.send(noHostConnectedError);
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

      const client = connectedClients.get(ws.id);
      client.role = "player";
      playerCountCurr++;
      console.log(`Client ${ws.id} has been assiged role of player`);

      ws.send(JSON.stringify({
        type: "SHOW_SCREEN",
        screen: "player-setup"
      }));

    } else if (message.type === "PLAYER_COUNT") {
      playerCountMax = message.count;
      readyToJoin = true;
      console.log(`Host ${ws.id} has choosen max player count: ${message.count}`);

      ws.send(JSON.stringify({
        type: "SHOW_SCREEN",
        screen: "waiting-lobby"
      }));

    } else {
      console.log("Unknown message");
    }
  });
});

// 3. Start listening on port 8080 for ALL devices on the network
server.listen(8080, '0.0.0.0', () => {
  console.log("Server running!");
  console.log("Open this URL on your phone's browser: http://10.130.9.12:8080");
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