import http, { IncomingMessage, ServerResponse } from "http";
import { logger } from "./utils/logger.js";
import { generateMessage } from "./utils/message.js";

const requestListener = async (req: IncomingMessage, res: ServerResponse) => {
  const message = generateMessage(req, 'Server 1');
  logger(message, 'server1.txt');

  res.writeHead(200);
  return res.end("Hello Message from the server");
};

const server = http.createServer(requestListener);

server.listen(8080, () => {
  console.log("Backend Server Live at 8080");
});
