import http, { type IncomingMessage, ServerResponse } from "http";
import https from "https";
import { logger } from "./logger.js";

export const createProxyRequest = (
  req: IncomingMessage,
  res: ServerResponse,
  targetUrl: URL,
) => {
  const isHttps = targetUrl.protocol === "https:";

  const upstreamURL = new URL(req.url || "", targetUrl);
  const headers = { ...req.headers };
  headers["host"] = targetUrl.host;

  const proxyRequest = (isHttps ? https : http).request(
    {
      hostname: targetUrl.hostname,
      port: targetUrl.port || (isHttps ? 443 : 80),
      path: upstreamURL.pathname + `?${upstreamURL.searchParams}`,
      method: req.method,
      headers,
    },
    (proxyResponse: IncomingMessage) => {
      console.log("Response gotten from server");
      res.writeHead(proxyResponse.statusCode || 500, proxyResponse.headers);

      // the forwarding is successful
      const successMessage = `\nForwading to ${targetUrl} successful with code ${proxyResponse.statusCode}\n`;
      logger(successMessage, "lb.txt");

      proxyResponse.pipe(res);
    },
  );

  proxyRequest.on("error", (err) => {
    console.log("Proxy Error");

    if (!res.headersSent) {
      res.writeHead(502, { "content-type": "application/json" });
    }

    const failedMessage = `\nForwarding to ${targetUrl} failed\n\n`;
    logger(failedMessage, "lb.txt");

    res.end(JSON.stringify({ error: "Bad Gateway" }));
  });

  // Client Fails (or Disconnects) while request is being piped to the upstream
  req.on('close', () => {
    if(!req.readableEnded){
      proxyRequest.destroy();
    }
  })

  // Client Fails when the response is being sent to the
  res.on("close", () => {
    if (!res.writableFinished) {
      // how do I access the proxyResponse from here
    }
  });

  return proxyRequest;
};
