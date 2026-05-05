export function today(): string {
  return new Date().toISOString().split('T')[0];
}

export function testDate(): string {
  return '2000-01-01';
}

export function uniqueEmail(): string {
  return `test-${Date.now()}@threefocus.com`;
}

export function testPrefix(label: string): string {
  return `[TEST] ${label}`;
}
