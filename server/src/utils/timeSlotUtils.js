/**
 * Utilities for time parsing, overlap detection, and discrete slot generation.
 */

// Convert "HH:mm" (24-hour) to total minutes from midnight
function timeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

// Convert total minutes from midnight to "HH:mm"
function minutesToTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

// Check if two time intervals overlap on the same date: [start1, end1) and [start2, end2)
function doTimeslotsOverlap(start1, end1, start2, end2) {
  const s1 = timeToMinutes(start1);
  const e1 = timeToMinutes(end1);
  const s2 = timeToMinutes(start2);
  const e2 = timeToMinutes(end2);

  // Two open intervals (s1, e1) and (s2, e2) overlap if and only if s1 < e2 && s2 < e1
  return s1 < e2 && s2 < e1;
}

// Generate 30-minute discrete slots between start and end (e.g., "19:00" to "20:30" -> ["19:00", "19:30", "20:00"])
function generateDiscreteSlots(startTime, endTime, intervalMinutes = 30) {
  const startMin = timeToMinutes(startTime);
  const endMin = timeToMinutes(endTime);
  const slots = [];

  for (let current = startMin; current < endMin; current += intervalMinutes) {
    slots.push(minutesToTime(current));
  }
  return slots;
}

// Validate date format YYYY-MM-DD
function isValidDateString(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const date = new Date(dateStr);
  return !isNaN(date.getTime());
}

module.exports = {
  timeToMinutes,
  minutesToTime,
  doTimeslotsOverlap,
  generateDiscreteSlots,
  isValidDateString
};
