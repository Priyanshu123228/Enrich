/**
 * Date and Time Utilities for Enrich Salon Booking
 */

/**
 * Returns today's date in local YYYY-MM-DD format
 */
export function getTodayDateString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Check if a selected time has already passed for a given date.
 * @param {string} dateStr - 'YYYY-MM-DD'
 * @param {string} timeStr - 'HH:MM' (24-hour format e.g. '14:30')
 * @param {number} bufferMinutes - Minimum advance notice required in minutes (default: 10 mins)
 * @returns {boolean} true if the time has passed
 */
export function isTimePassed(dateStr, timeStr, bufferMinutes = 10) {
  if (!dateStr || !timeStr) return false;

  const todayStr = getTodayDateString();

  if (dateStr < todayStr) return true;
  if (dateStr > todayStr) return false;

  const now = new Date();
  const [hrs, mins] = timeStr.split(':').map(Number);
  const targetMinutes = (hrs || 0) * 60 + (mins || 0);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  return targetMinutes <= currentMinutes + bufferMinutes;
}
