/** A gym week counts when this many distinct gym days land in Monday–Sunday. */
export var GYM_WEEK_VISIT_GOAL = 5;

function parseLocalDate(dateKey) {
  if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(String(dateKey))) return null;
  var d = new Date(String(dateKey) + "T12:00:00");
  if (isNaN(d.getTime())) return null;
  return d;
}

function formatLocalDate(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function addLocalDays(dateKey, n) {
  var d = parseLocalDate(dateKey);
  if (!d) return null;
  d.setDate(d.getDate() + n);
  return formatLocalDate(d);
}

/** Monday of the local Monday–Sunday week that contains dateKey. */
export function mondayOfWeek(dateKey) {
  var d = parseLocalDate(dateKey);
  if (!d) return null;
  var dow = d.getDay();
  var back = dow === 0 ? 6 : dow - 1;
  d.setDate(d.getDate() - back);
  return formatLocalDate(d);
}

/**
 * Count gym visits in [startKey, endKey], ignoring dates after todayKey.
 * Completions are keyed by local calendar date, so one day is one visit.
 */
export function countGymVisitsInRange(doneMap, startKey, endKey, todayKey) {
  if (!startKey || !endKey) return 0;
  var n = 0;
  var seen = {};
  Object.keys(doneMap || {}).forEach(function (k) {
    if (!doneMap[k] || seen[k]) return;
    if (k < startKey || k > endKey) return;
    if (todayKey && k > todayKey) return;
    seen[k] = true;
    n++;
  });
  return n;
}

function weekVisitCount(doneMap, weekMonday, todayKey) {
  var weekSunday = addLocalDays(weekMonday, 6);
  if (!weekSunday) return 0;
  return countGymVisitsInRange(doneMap, weekMonday, weekSunday, todayKey);
}

/**
 * Consecutive Monday–Sunday weeks with at least 5 gym visits.
 * The current week never breaks the streak before Sunday ends, and it
 * adds to the streak as soon as it reaches 5 visits.
 */
export function gymWeekStreak(doneMap, todayKey) {
  var weekMonday = mondayOfWeek(todayKey);
  if (!weekMonday) return 0;
  var streak = 0;
  if (weekVisitCount(doneMap, weekMonday, todayKey) >= GYM_WEEK_VISIT_GOAL) streak++;
  var cursor = addLocalDays(weekMonday, -7);
  for (var i = 0; i < 520 && cursor; i++) {
    if (weekVisitCount(doneMap, cursor, todayKey) >= GYM_WEEK_VISIT_GOAL) {
      streak++;
      cursor = addLocalDays(cursor, -7);
    } else {
      break;
    }
  }
  return streak;
}

export function gymWeekStreakLabel(streak) {
  return Number(streak) === 1 ? "week" : "weeks";
}
