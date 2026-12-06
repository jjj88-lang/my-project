import { describe, expect, it } from "vitest";
import { BOOKING, generateSlots } from "@/server/booking";
import { ageOn, formatInZone, isValidTimeZone, offsetMinutes, zonedParts, zonedToUtc } from "@/server/time";

describe("time zones", () => {
  it("converts wall-clock time to UTC on both sides of a daylight-saving change", () => {
    // New York: UTC-5 in winter, UTC-4 in summer.
    expect(zonedToUtc(2027, 1, 15, 19 * 60, "America/New_York").toISOString()).toBe("2027-01-16T00:00:00.000Z");
    expect(zonedToUtc(2027, 7, 15, 19 * 60, "America/New_York").toISOString()).toBe("2027-07-15T23:00:00.000Z");
    // The evening after clocks spring forward (14 March 2027) is already on summer time.
    expect(zonedToUtc(2027, 3, 14, 19 * 60, "America/New_York").toISOString()).toBe("2027-03-14T23:00:00.000Z");
  });

  it("handles zones east of UTC and half-hour offsets", () => {
    expect(zonedToUtc(2027, 1, 15, 9 * 60, "Asia/Seoul").toISOString()).toBe("2027-01-15T00:00:00.000Z");
    expect(zonedToUtc(2027, 1, 15, 9 * 60, "Asia/Shanghai").toISOString()).toBe("2027-01-15T01:00:00.000Z");
    expect(offsetMinutes(new Date("2027-01-15T00:00:00Z"), "Asia/Kolkata")).toBe(330);
  });

  it("reports the weekday in the zone, not in UTC", () => {
    // 01:00 UTC on a Saturday is still Friday evening in Chicago.
    const p = zonedParts(new Date("2027-01-16T01:00:00Z"), "America/Chicago");
    expect([p.weekday, p.hour]).toEqual([5, 19]);
  });

  it("validates zone names and formats in the family's zone", () => {
    expect(isValidTimeZone("Asia/Seoul")).toBe(true);
    expect(isValidTimeZone("Mars/Olympus")).toBe(false);
    expect(formatInZone(new Date("2027-01-16T00:00:00Z"), "Asia/Seoul", "en-US", { hour: "numeric", hourCycle: "h23" })).toBe("09");
  });

  it("computes age for the under-13 and under-18 rules", () => {
    const now = new Date("2026-12-06T12:00:00Z");
    expect(ageOn("2013-12-06", now)).toBe(13);
    expect(ageOn("2013-12-07", now)).toBe(12);
    expect(ageOn("2008-12-06", now)).toBe(18);
    expect(ageOn("2008-12-07", now)).toBe(17);
  });
});

describe("slot generation", () => {
  const mentorId = "mentor-1";
  // Mondays 19:00–21:30 Eastern.
  const rules = [{ mentorId, weekday: 1, startMinute: 19 * 60, endMinute: 21 * 60 + 30, timezone: "America/New_York" }];
  const now = new Date("2027-03-01T15:00:00Z"); // a Monday, 10:00 Eastern

  it("offers every half hour that fits, and nothing that overruns the block", () => {
    const slots = generateSlots(rules, [], 30, now).get(mentorId) ?? [];
    const first = slots.filter((d) => d.toISOString().startsWith("2027-03-09") || d.toISOString().startsWith("2027-03-08T2"));
    // 19:00, 19:30, 20:00, 20:30, 21:00 Eastern on 8 March = 00:00–02:00 UTC on 9 March.
    expect(first.map((d) => d.toISOString())).toEqual(["2027-03-09T00:00:00.000Z", "2027-03-09T00:30:00.000Z", "2027-03-09T01:00:00.000Z", "2027-03-09T01:30:00.000Z", "2027-03-09T02:00:00.000Z"]);
    const hour = generateSlots(rules, [], 60, now).get(mentorId) ?? [];
    expect(hour.filter((d) => d.toISOString().startsWith("2027-03-09")).map((d) => d.toISOString())).toEqual(["2027-03-09T00:00:00.000Z", "2027-03-09T00:30:00.000Z", "2027-03-09T01:00:00.000Z", "2027-03-09T01:30:00.000Z"]);
  });

  it("keeps the mentor's local time fixed across the daylight-saving change", () => {
    const slots = generateSlots(rules, [], 30, now).get(mentorId) ?? [];
    // Monday 15 March 2027 is after the change: 19:00 EDT = 23:00 UTC.
    expect(slots.some((d) => d.toISOString() === "2027-03-15T23:00:00.000Z")).toBe(true);
    expect(slots.some((d) => d.toISOString() === "2027-03-16T00:00:00.000Z")).toBe(true); // 20:00 EDT
    expect(slots.every((d) => new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short" }).format(d) === "Mon")).toBe(true);
  });

  it("respects minimum notice and the booking horizon", () => {
    const slots = generateSlots(rules, [], 30, now).get(mentorId) ?? [];
    const earliest = now.getTime() + BOOKING.minNoticeHours * 3600_000;
    const latest = now.getTime() + BOOKING.horizonDays * 86400_000;
    expect(slots.length).toBeGreaterThan(0);
    for (const d of slots) {
      expect(d.getTime()).toBeGreaterThanOrEqual(earliest);
      expect(d.getTime()).toBeLessThanOrEqual(latest);
    }
    // Today's 19:00 is only 9 hours away, which is inside the 12-hour notice window.
    expect(slots.some((d) => d.toISOString() === "2027-03-02T00:00:00.000Z")).toBe(false);
  });

  it("removes anything overlapping an existing booking, including partial overlaps", () => {
    const busy = [{ mentorId, startsAt: new Date("2027-03-09T00:30:00Z"), endsAt: new Date("2027-03-09T01:30:00Z") }];
    const half = (generateSlots(rules, busy, 30, now).get(mentorId) ?? []).map((d) => d.toISOString()).filter((s) => s.startsWith("2027-03-09"));
    expect(half).toEqual(["2027-03-09T00:00:00.000Z", "2027-03-09T01:30:00.000Z", "2027-03-09T02:00:00.000Z"]);
    const hour = (generateSlots(rules, busy, 60, now).get(mentorId) ?? []).map((d) => d.toISOString()).filter((s) => s.startsWith("2027-03-09"));
    expect(hour).toEqual(["2027-03-09T01:30:00.000Z"]);
  });

  it("ignores another mentor's bookings and blocks too short for the session", () => {
    const busy = [{ mentorId: "someone-else", startsAt: new Date("2027-03-09T00:00:00Z"), endsAt: new Date("2027-03-09T03:00:00Z") }];
    expect((generateSlots(rules, busy, 30, now).get(mentorId) ?? []).some((d) => d.toISOString() === "2027-03-09T00:00:00.000Z")).toBe(true);
    const short = [{ mentorId, weekday: 1, startMinute: 600, endMinute: 630, timezone: "America/New_York" }];
    expect(generateSlots(short, [], 60, now).get(mentorId)).toBeUndefined();
  });

  it("offers no times at all when a mentor has set no availability", () => {
    expect(generateSlots([], [], 30, now).size).toBe(0);
  });
});
