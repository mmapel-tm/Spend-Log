export const MAX_AMOUNT = 1000000

export function toId(value) {
  const number = Number(value)
  return Number.isInteger(number) && number > 0 ? number : null
}

export function checkName(name) {
  if (!name) return "Category name is required"
  if (name.length > 30) return "Category name must be 30 characters or less"
  return null
}

export function checkAmount(value) {
  const text = String(value ?? "").trim()

  if (text.startsWith(".")) {
    return "Amount cannot start with a dot. Use 0.50 instead of .50"
  }

  if (!/^(0|[1-9]\d*)(\.\d{1,2})?$/.test(text)) {
    return "Amount must be a number like 150 or 150.50 (up to 2 decimals, no letters)"
  }

  const number = Number(text)

  if (number <= 0) return "Amount must be greater than 0"
  if (number > MAX_AMOUNT) return "Amount cannot be more than " + MAX_AMOUNT

  return null
}

export function checkDate(value) {
  const text = String(value || "")

  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return "Date is invalid"

  const date = new Date(text + "T00:00:00Z")

  if (Number.isNaN(date.getTime())) return "Date is invalid"
  if (date.toISOString().slice(0, 10) !== text) return "Date is invalid"

  return null
}
