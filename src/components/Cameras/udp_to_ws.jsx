const dgram = require('dgram');
const WebSocket = require('ws');
const http = require('http');

const udpPort = 5000;
const wsPort = 8080;

// UDP server
const udpServer = dgram.createSocket('udp4');

udpServer.on('message', (msg) => {
  // console.log(`Received UDP message of size ${msg.length}`);

  // Broadcast the image data to all WebSocket clients
  wsServer.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(msg);
    }
  });
});

udpServer.on('listening', () => {
  console.log(`UDP server listening on port ${udpPort}`);
});
udpServer.bind(udpPort);

// WebSocket server
const server = http.createServer();
const wsServer = new WebSocket.Server({ server });

wsServer.on('connection', () => {
  console.log('WebSocket client connected');
});

server.listen(wsPort, () => {
  console.log(`WebSocket server running on port ${wsPort}`);
});