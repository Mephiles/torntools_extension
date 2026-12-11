export type HealthStatus = "checking" | "healthy" | "corrupted";

export function getHealthStatus<T>(value: T | undefined, isHealthy: (value: T) => boolean): HealthStatus {
	if (value === undefined) return "checking";

	return isHealthy(value) ? "healthy" : "corrupted";
}
