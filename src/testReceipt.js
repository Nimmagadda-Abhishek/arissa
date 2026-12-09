export function readTestReceipt() {
  try {
    const saved = JSON.parse(sessionStorage.getItem('arissa-test-receipt') || 'null')
    if (saved && /^TEST-[A-F0-9]{8}$/.test(saved.reference) && Number.isSafeInteger(saved.total) && saved.total > 0) return saved
  } catch {
    // The test receipt is optional when browser storage is unavailable.
  }
  return null
}
