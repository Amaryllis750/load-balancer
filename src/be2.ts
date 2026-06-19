import http, { IncomingMessage, ServerResponse } from "http";
import { logger } from "./utils/logger.js";

const requestListener = async (req: IncomingMessage, res: ServerResponse) => {
  const message = `Server 2
  Received Request from ${req.headers.host}
    ${req.method}/ ${req.httpVersion}
    Host: ${req.headers.host}
    User-Agent: ${req.headers["user-agent"]}
    Accept: ${req.headers.accept}\n`;

  logger(message, 'server2.txt');

  res.writeHead(200);
  return res.end("Hello Message from the server");
};

const server = http.createServer(requestListener);

server.listen(8081, () => {
  console.log("Backend Server Live at 8081");
});
