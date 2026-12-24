/** "March 16, 2026" from "2026-03-16", without shifting the day. */
export function formatPostDate(date: string): string {
	if (!date) return '';
	return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', {
		year: 'numeric',
		month: 'long',
		day: 'numeric',
		timeZone: 'UTC'
	});
}
