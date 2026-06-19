import http, { IncomingMessage, ServerResponse } from "http";

const requestListener = async (req: IncomingMessage, res: ServerResponse) => {
  const message = `Received Request from ${req.headers.host}
    ${req.method}/ ${req.httpVersion}
    Host: ${req.headers.host}
    User-Agent: ${req.headers["user-agent"]}
    Accept: ${req.headers.accept}`;

  console.log(message);

  res.writeHead(200);
  return res.end("Hello Message from the server");
};

const server = http.createServer(requestListener);

server.listen(8081, () => {
  console.log("Backend Server Live at 8081");
});
