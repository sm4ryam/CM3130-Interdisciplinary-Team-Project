import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. Create a basic Web Server to serve the HTML page to your phone
const server = createServer((req, res) => {
  if (req.url === "/") {
    const filePath = path.join(__dirname, "../websocket_client/home.html");

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end("Error loading home.html");
        return;
      }

      res.writeHead(200, { "content-type": "text/html"});
      res.end(content);
    });
  } else {
    res.writeHead(404);
    res.end();
  }
});

// 2. Attach your WebSocket server to the Web Server
const wss = new WebSocketServer({ server });

wss.on("connection", (ws) => {
  console.log("New client connected!");
  ws.send("Hello there!");

  ws.on("message", (message) => {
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
  });
});

// 3. Start listening on port 8080 for ALL devices on the network
server.listen(8080, '0.0.0.0', () => {
  console.log("Server running!");
  console.log("Open this URL on your phone's browser: http://10.130.9.12:8080");
});