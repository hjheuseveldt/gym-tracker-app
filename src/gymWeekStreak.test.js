import { test } from "node:test";
import assert from "node:assert/strict";
import {
  GYM_WEEK_VISIT_GOAL,
  mondayOfWeek,
  countGymVisitsInRange,
  gymWeekStreak,
  gymWeekStreakLabel,
} from "./gymWeekStreak.js";

function doneOn(dates) {
  var done = {};
  dates.forEach(function (k) {
    done[k] = true;
  });
  return done;
}

test("a week runs Monday through Sunday", () => {
  assert.equal(mondayOfWeek("2026-12-21"), "2026-12-21");
  assert.equal(mondayOfWeek("2026-12-23"), "2026-12-21");
  assert.equal(mondayOfWeek("2026-12-27"), "2026-12-21");
  assert.equal(mondayOfWeek("2026-12-28"), "2026-12-28");
  assert.equal(mondayOfWeek("2026-12-20"), "2026-12-14");
});

test("a gym visit is one completed gym day, even if the date is listed twice", () => {
  var done = doneOn(["2026-12-14", "2026-12-15", "2026-12-15"]);
  assert.equal(countGymVisitsInRange(done, "2026-12-14", "2026-12-20", "2026-12-23"), 2);
});

test("visits after today do not count toward the current week", () => {
  var done = doneOn(["2026-12-21", "2026-12-22", "2026-12-24"]);
  assert.equal(countGymVisitsInRange(done, "2026-12-21", "2026-12-27", "2026-12-23"), 2);
});

test("five visits in a finished week count; four do not", () => {
  assert.equal(GYM_WEEK_VISIT_GOAL, 5);
  var five = doneOn(["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11"]);
  var four = doneOn(["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10"]);
  assert.equal(gymWeekStreak(five, "2026-12-16"), 1);
  assert.equal(gymWeekStreak(four, "2026-12-16"), 0);
});

test("an unfinished current week does not break the streak before Sunday ends", () => {
  var lastWeek = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"];
  assert.equal(gymWeekStreak(doneOn(lastWeek), "2026-12-23"), 1);
  assert.equal(gymWeekStreak(doneOn(lastWeek.concat(["2026-12-21", "2026-12-22"])), "2026-12-23"), 1);
});

test("the current week adds to the streak once it reaches five visits", () => {
  var lastWeek = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"];
  var thisWeek = ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25"];
  assert.equal(gymWeekStreak(doneOn(lastWeek.concat(thisWeek)), "2026-12-25"), 2);
});

test("a finished week under five visits breaks the streak", () => {
  var older = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11"];
  var lastWeekFour = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17"];
  assert.equal(gymWeekStreak(doneOn(older.concat(lastWeekFour)), "2026-12-23"), 0);
});

test("consecutive qualifying weeks accumulate", () => {
  var dates = [
    "2026-11-30",
    "2026-12-01",
    "2026-12-02",
    "2026-12-03",
    "2026-12-04",
    "2026-12-07",
    "2026-12-08",
    "2026-12-09",
    "2026-12-10",
    "2026-12-11",
  ];
  assert.equal(gymWeekStreak(doneOn(dates), "2026-12-16"), 2);
});

test("the Today label uses week or weeks", () => {
  assert.equal(gymWeekStreakLabel(0), "weeks");
  assert.equal(gymWeekStreakLabel(1), "week");
  assert.equal(gymWeekStreakLabel(3), "weeks");
});
