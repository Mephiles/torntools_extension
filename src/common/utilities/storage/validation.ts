export function isEnumValue<T>(enumObject: Record<string, T>, value: unknown): value is T {
	return Object.values(enumObject).includes(value as T);
}

export function isEnumArray<T>(enumObject: Record<string, T>, value: unknown): value is T[] {
	return Array.isArray(value) && value.every((item) => isEnumValue(enumObject, item));
}
