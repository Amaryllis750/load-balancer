import type { Target, TargetGroup } from "../types/target_group.type.js";
import { readFileSync, existsSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const TARGET_GROUP_PATH = join(__dirname, "../target_group.json");

function isTargetGroup(value: unknown): value is TargetGroup {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.targetGroupName === "string" &&
    typeof v.protocol === "string" &&
    typeof v.healthCheck === "object" &&
    Array.isArray(v.targets)
  );
}
function createDefaultTargetGroup(name: string): TargetGroup {
  return {
    targetGroupName: name,
    protocol: "HTTP",
    healthCheck: {
      path: "/health",
      intervalSeconds: 30,
      timeoutSeconds: 5,
      healthyThreshold: 2,
      unhealthyThreshold: 3,
    },
    targets: [],
  };
}

function loadTargetGroup(path: string, name: string): TargetGroup {
  const fileMissing = !existsSync(path);
  const fileEmpty = !fileMissing && !readFileSync(path, "utf-8").trim();

  if (fileMissing || fileEmpty) {
    const defaultGroup = createDefaultTargetGroup(name);
    writeFileSync(path, JSON.stringify(defaultGroup, null, 2), "utf-8");
    return defaultGroup;
  }

  const raw = readFileSync(path, "utf-8");

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`Invalid JSON in ${path}: ${(err as Error).message}`);
  }

  if (!isTargetGroup(parsed)) {
    throw new Error(`File does not match TargetGroup shape: ${path}`);
  }

  return parsed;
}

export function registerTargets(targets: Omit<Target, "health" | "id">[]) {
  const targetGroup = loadTargetGroup(TARGET_GROUP_PATH, "servers-tg");

  const existingKeys = new Set(
    targetGroup.targets.map((t) => `${t.ip}:${t.port}`),
  );
  const targetsToRegister = targets.filter(
    (t) => !existingKeys.has(`${t.ip}:${t.port}`),
  );

  const maxId = targetGroup.targets.length
    ? Math.max(...targetGroup.targets.map((t) => t.id))
    : 0;

  const createdTargets: Target[] = targetsToRegister.map((t, i) => ({
    id: maxId + 1 + i,
    ip: t.ip,
    port: t.port,
    health: "healthy",
  }));

  targetGroup.targets = createdTargets;

  writeFileSync(TARGET_GROUP_PATH, JSON.stringify(targetGroup, null, 2), "utf-8");

  return createdTargets;
}