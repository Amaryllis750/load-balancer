import type { IncomingMessage, ServerResponse } from "http";
import { logger } from "./utils/logger.js";
import { generateMessage } from "./utils/message.js";
import http from "http";

const DEFAULT_PORTS = [8080, 8081];

const requestListener = async (req: IncomingMessage, res: ServerResponse) => {
  const message = generateMessage(req, "Server 2");

  logger(message, "server2.txt");

  res.writeHead(200);
  return res.end("Hello Message from the server");
};

let ports = process.argv
  .slice(2)
  .map(Number)
  .filter((n) => !isNaN(n));
if (ports.length == 0) {
  ports = DEFAULT_PORTS;
}

ports.forEach((port) => {
  try {
    const server = http.createServer(requestListener);
    server.listen(port, () => {
      console.log(`Server listening on ${port}...`);
    });
  } catch (e) {
    console.log(`Issue starting server on ${port}`);
    console.log(`Moving onto next port`);
  }
});
