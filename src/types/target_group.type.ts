type Protocol = "HTTP" | "HTTPS" | "TCP" | "UDP";
type HealthStatus = "healthy" | "unhealthy" | "initial" | "draining" | "unused";

interface HealthCheck {
  path: string;
  intervalSeconds: number;
  timeoutSeconds: number;
  healthyThreshold: number;
  unhealthyThreshold: number;
}
export interface Target {
  id: number;
  ip: string;
  port: number;
  health: HealthStatus;
}

export interface TargetGroup {
  targetGroupName: string;
  protocol: Protocol;
  healthCheck: HealthCheck;
  targets: Target[];
}