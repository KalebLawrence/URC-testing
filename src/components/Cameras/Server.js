// const dgram = require('dgram');
// const server = dgram.createSocket('udp4');

// server.on('error', (err) => {
//     console.log('server error');
//     server.close();
// });

// server.bind(8080);

// // potentially useful info: https://stackoverflow.com/questions/45465060/any-method-for-udp-streaming-video-to-be-played-in-html-browser-page
// // potential steps to be taken:
// /*
// Server-side: receive udp stream: set up a server application to listen on a specific udp port for incoming video packets
// Packet decoding: use ffmpeg to decode the received udp packets into individual video frames
// Frame processing: resize the frames as necessary
// data forwarding: send the decoded frames to the client-side application via websockets

// Client-side: connect to the server to receive the decoded video frames
// Frame rendering: continuously update the canvas to display the frames

// */