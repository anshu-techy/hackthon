/**
 * Escapes a CSV field and wraps in quotes if needed.
 */
function escapeField(value) {
  const s = value == null ? '' : String(value);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Builds CSV text from rows (array of objects with consistent keys).
 * @param {string[]} headers
 * @param {object[]} rows
 */
function toCSV(headers, rows) {
  const headerLine = headers.map(escapeField).join(',');
  const lines = rows.map((row) =>
    headers.map((h) => escapeField(row[h])).join(',')
  );
  return [headerLine, ...lines].join('\r\n');
}

module.exports = { toCSV };
