import http, { IncomingMessage, request, ServerResponse } from "http";
import https from "https";

interface ProxyOptions {
  target: string;
}

const proxyServer = (options: ProxyOptions) => {
  const targetUrl = new URL(options.target);
  const isHttps = targetUrl.protocol === "https:";

  const requestListener = async (req: IncomingMessage, res: ServerResponse) => {
    const message = `Received Request from ${req.headers.host}
    ${req.method}/ ${req.httpVersion}
    Host: ${req.headers.host}
    User-Agent: ${req.headers["user-agent"]}
    Accept: ${req.headers.accept}`;

    console.log(message);

    const upstreamURL = new URL(req.url || "", options.target);
    const headers = { ...req.headers };
    headers["host"] = targetUrl.host; // fix the host

    // remove the jump headers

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
        proxyResponse.pipe(res);
      },
    );

    proxyRequest.on("error", (err) => {
      console.log("Proxy Error");

      if (!res.headersSent) {
        res.writeHead(502, { "content-type": "application/json" });
      }
      res.end(JSON.stringify({ error: "Bad Gateway" }));
    });

    req.pipe(proxyRequest);
  };

  return requestListener;
};
    
const server = http.createServer(
  proxyServer({ target: "http://localhost:8080" }),
);

server.listen(8000, () => {
  console.log("Server is listening on port 8000");
});
