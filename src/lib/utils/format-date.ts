export function formatCitizenDate(value: string): string {
  const date = value.includes("T") ? new Date(value) : new Date(`${value}T00:00:00.000Z`);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatShortCitizenDate(value: string): string {
  const date = value.includes("T") ? new Date(value) : new Date(`${value}T00:00:00.000Z`);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(date);
}
