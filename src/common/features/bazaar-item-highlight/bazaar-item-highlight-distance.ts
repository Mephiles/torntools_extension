export const PRELOADER_IGNORE_OFFSET = 500;

export function isBeyondOffset(elementTop: number, viewportBottom: number): boolean {
	return elementTop - viewportBottom >= PRELOADER_IGNORE_OFFSET;
}
