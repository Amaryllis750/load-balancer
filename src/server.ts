import http, { IncomingMessage, request, ServerResponse } from "http";
import https from "https";
import { roundRobin } from "./lb_algorithms.js";
import { logger } from "./utils/logger.js";
import { generateMessage } from "./utils/message.js";
import { createProxyRequest } from "./utils/createProxy.js";

const proxyServer = (options: Record<string, number>) => {
  const requestListener = async (req: IncomingMessage, res: ServerResponse) => {

    const target = roundRobin(options);
    const targetUrl = new URL(target);
    
    logger(generateMessage(req, 'Load Balancer'), 'lb.txt');   // log message about connection

    const proxyRequest = createProxyRequest(req, res, targetUrl); // create a proxy request to the target
    
    req.pipe(proxyRequest);
  };

  return requestListener;
};

const server = http.createServer(
  proxyServer({
    "http://localhost:8080": 0,
    "http://localhost:8081": 0,
  }),
);

server.listen(8000, () => {
  console.log("Server is listening on port 8000");
});
