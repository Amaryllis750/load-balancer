import type { IncomingMessage } from "node:http";

export const generateMessage = (req: IncomingMessage, title?: string) => {
  const message = `${title ? title : ""}
  Received Request from ${req.headers.host}
    ${req.method}/ ${req.httpVersion}
    Host: ${req.headers.host}
    User-Agent: ${req.headers["user-agent"]}
    Accept: ${req.headers.accept}\n`;

  return message;
};
