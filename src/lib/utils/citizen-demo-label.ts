export function citizenDemoLabel(value: string) {
  return value
    .replace(/\s*\(mock\)$/i, "")
    .replace(/^mock official\s*·\s*/i, "Assigned election official · ");
}
