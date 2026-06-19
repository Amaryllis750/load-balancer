import http, { IncomingMessage, ServerResponse } from "http";
import { logger } from "./utils/logger.js";
import { generateMessage } from "./utils/message.js";

const requestListener = async (req: IncomingMessage, res: ServerResponse) => {
  const message = generateMessage(req, 'Server 2');

  logger(message, 'server2.txt');

  res.writeHead(200);
  return res.end("Hello Message from the server");
};

const server = http.createServer(requestListener);

server.listen(8081, () => {
  console.log("Backend Server Live at 8081");
});
