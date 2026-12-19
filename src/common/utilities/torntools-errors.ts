// This exists just so we can identify an error from being custom by us.
export abstract class CustomTornToolsError extends Error {
	abstract loggingContext(): object;
}
