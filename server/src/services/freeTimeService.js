/**
 * Parses "HH:MM" to minutes from midnight.
 */
function timeToMinutes(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Merges overlapping intervals [start,end) in minutes.
 */
function mergeIntervals(intervals) {
  if (!intervals.length) return [];
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const out = [sorted[0]];
  for (let i = 1; i < sorted.length; i += 1) {
    const cur = sorted[i];
    const last = out[out.length - 1];
    if (cur[0] <= last[1]) {
      last[1] = Math.max(last[1], cur[1]);
    } else {
      out.push(cur);
    }
  }
  return out;
}

/**
 * Given busy intervals and a day window, returns free gaps as { start, end } in "HH:MM".
 * @param {{startTime:string,endTime:string}[]} slots
 * @param {{start:string,end:string}} dayWindow default school-ish day
 */
function computeFreeSlots(slots, dayWindow = { start: '09:00', end: '17:00' }) {
  const winStart = timeToMinutes(dayWindow.start);
  const winEnd = timeToMinutes(dayWindow.end);
  const busy = mergeIntervals(
    slots.map((s) => [timeToMinutes(s.startTime), timeToMinutes(s.endTime)])
  );

  const free = [];
  let cursor = winStart;
  for (const [b0, b1] of busy) {
    if (b0 > cursor) {
      free.push({ start: minutesToTime(cursor), end: minutesToTime(Math.min(b0, winEnd)) });
    }
    cursor = Math.max(cursor, b1);
    if (cursor >= winEnd) break;
  }
  if (cursor < winEnd) {
    free.push({ start: minutesToTime(cursor), end: minutesToTime(winEnd) });
  }
  return free.filter((f) => timeToMinutes(f.start) < timeToMinutes(f.end));
}

function minutesToTime(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

module.exports = { computeFreeSlots, timeToMinutes };
