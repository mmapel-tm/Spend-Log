export const MAX_AMOUNT = 1000000

export function cleanAmount(value, previous) {
  let text = value.replace(/,/g, ".").replace(/[^0-9.]/g, "")

  // A dot can never be the first character
  if (text.startsWith(".")) return previous

  // Only one dot allowed
  const firstDot = text.indexOf(".")
  if (firstDot !== -1) {
    text = text.slice(0, firstDot + 1) + text.slice(firstDot + 1).replace(/\./g, "")
  }

  let [whole, decimals] = text.split(".")

  // No extra leading zeros (05 becomes 5, but 0.5 stays)
  whole = whole.replace(/^0+(?=\d)/, "").slice(0, 7)

  if (decimals !== undefined) decimals = decimals.slice(0, 2)

  const result = decimals !== undefined ? whole + "." + decimals : whole

  if (Number(result) > MAX_AMOUNT) return previous

  return result
}

export function isValidAmount(text) {
  if (!/^(0|[1-9]\d*)(\.\d{1,2})?$/.test(text)) return false

  const number = Number(text)

  return number > 0 && number <= MAX_AMOUNT
}

export function formatMoney(value) {
  return (
    "₱" +
    Number(value).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  )
}

export function formatDate(text) {
  return new Date(text + "T00:00:00").toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric"
  })
}

export function today() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")

  return now.getFullYear() + "-" + month + "-" + day
}
