// Anyone can send any type of value to an API, so non-text values are treated as empty.
export function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}
