import type { IncomingMessage, Server, ServerResponse } from "http";
import { logger } from "./utils/logger.js";
import { generateMessage } from "./utils/message.js";
import http from "http";
import { registerTargets } from "./utils/target_group.controller.js";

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
const readyPorts = new Set(ports);

const servers: Server[] = [];
readyPorts.forEach((port) => {
  try {
    const server = http.createServer(requestListener);
    server.listen(port, () => {
      console.log(`Server listening on ${port}...`);
    });
    servers.push(server);
  } catch (e) {
    //TODO: Server error is thrown asynchronously and will never be caught here
    console.log(`Issue starting server on ${port}`);
    console.log(`Removing port from available ports...`);
    readyPorts.delete(port);
    console.log(`Moving onto next port`);
  }
});

// register the ports...
const availablePorts = [...readyPorts].map((port) => ({
  ip: "127.0.0.1",
  port: port,
}));

try {
  registerTargets(availablePorts);
  console.log(`Servers have been successfully registered on target group`);
} catch (err) {
  console.log("Error loading the target group from the target group JSON");
  console.error(err);
  servers.forEach((s) => {
    s.close();
  });
}
