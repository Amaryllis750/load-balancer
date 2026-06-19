import http, { IncomingMessage, request, ServerResponse } from "http";
import https from "https";
import { roundRobin } from "./lb_algorithms.js";
import { logger } from "./utils/logger.js";
import { generateMessage } from "./utils/message.js";

const proxyServer = (options: Record<string, number>) => {
  const requestListener = async (req: IncomingMessage, res: ServerResponse) => {
    const target = roundRobin(options);
    const targetUrl = new URL(target);
    const isHttps = targetUrl.protocol === "https:";

    let message = generateMessage(req, 'Load Balancer');

    const upstreamURL = new URL(req.url || "", target);
    const headers = { ...req.headers };
    headers["host"] = targetUrl.host;

    //TODO: remove the jump headers

    const proxyRequest = (isHttps ? https : http).request(
      {
        hostname: targetUrl.hostname,
        port: targetUrl.port || (isHttps ? 443 : 80),
        path: upstreamURL.pathname + upstreamURL.searchParams,
        method: req.method,
        headers,
      },
      (proxyResponse) => {
        console.log("Response gotten from server");
        res.writeHead(proxyResponse.statusCode || 500, proxyResponse.headers);
    
        // the forwarding is successful
        message += `\nForwading to ${targetUrl} successful with code ${proxyResponse.statusCode}\n\n`;
        logger(message, "lb.txt");

        proxyResponse.pipe(res);
      },
    );

    proxyRequest.on("error", (err) => {
      console.log("Proxy Error");

      if (!res.headersSent) {
        res.writeHead(502, { "content-type": "application/json" });
      }

      message += `\nForwarding to ${targetUrl} failed\n\n`;
      logger(message, 'lb.txt');
      
      res.end(JSON.stringify({ error: "Bad Gateway" }));
    });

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
