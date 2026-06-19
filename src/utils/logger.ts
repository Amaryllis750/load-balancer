import * as fs from "fs/promises";

export const logger = async (message: string, filename: string) => {
    await fs.appendFile(`logs/${filename}`, `${message}\n`);
}   