import { describe, expect, it } from "vitest";
import { can, type Permission, type Relation, type Viewer } from "@/server/authz";

const none: Relation = { self: false, parent: false, mentor: false };
const student: Viewer = { id: "s", role: "student", isAdmin: false };
const parent: Viewer = { id: "p", role: "parent", isAdmin: false };
const mentor: Viewer = { id: "m", role: "mentor", isAdmin: false };
const admin: Viewer = { id: "a", role: "mentor", isAdmin: true };

const ALL: Permission[] = ["student:view", "tasks:view", "tasks:create", "tasks:toggle", "tasks:delete", "essays:list", "essay:read", "essay:write", "essay:share", "feedback:write", "scores:view", "scores:write", "activities:view", "activities:write", "notes:view", "notes:write", "reports:view", "reports:write", "messages:view", "messages:write"];

describe("authorization matrix", () => {
  it("gives a stranger nothing, whatever their role", () => {
    for (const viewer of [student, parent, mentor]) for (const p of ALL) expect(can(viewer, none, p), `${viewer.role} ${p}`).toBe(false);
  });

  it("does not let one student act on another student", () => {
    for (const p of ALL) expect(can(student, { ...none, self: false }, p)).toBe(false);
  });

  it("lets a student manage their own work but not write mentor records", () => {
    const self = { ...none, self: true };
    for (const p of ["tasks:create", "tasks:toggle", "essay:write", "essay:share", "scores:write", "activities:write", "messages:write"] as const) expect(can(student, self, p), p).toBe(true);
    for (const p of ["notes:write", "reports:write", "feedback:write", "tasks:delete"] as const) expect(can(student, self, p), p).toBe(false);
  });

  it("lets a parent see progress but never private drafts", () => {
    const rel = { ...none, parent: true };
    for (const p of ["student:view", "tasks:view", "essays:list", "scores:view", "activities:view", "notes:view", "reports:view", "messages:view", "messages:write"] as const) expect(can(parent, rel, p), p).toBe(true);
    expect(can(parent, rel, "essay:read")).toBe(false);
    expect(can(parent, rel, "essay:read", { essayShared: false })).toBe(false);
    expect(can(parent, rel, "essay:read", { essayShared: true })).toBe(true);
    for (const p of ["essay:write", "essay:share", "feedback:write", "tasks:create", "tasks:toggle", "tasks:delete", "scores:write", "activities:write", "notes:write", "reports:write"] as const) expect(can(parent, rel, p), p).toBe(false);
  });

  it("lets an assigned mentor read and give feedback, but never author essay text", () => {
    const rel = { ...none, mentor: true };
    for (const p of ["essay:read", "feedback:write", "notes:write", "reports:write", "tasks:create", "tasks:delete"] as const) expect(can(mentor, rel, p), p).toBe(true);
    for (const p of ["essay:write", "essay:share", "scores:write", "activities:write"] as const) expect(can(mentor, rel, p), p).toBe(false);
  });

  it("nobody but the student can write or share an essay, including admins", () => {
    for (const [viewer, rel] of [[parent, { ...none, parent: true }], [mentor, { ...none, mentor: true }], [admin, none]] as const) {
      expect(can(viewer, rel, "essay:write")).toBe(false);
      expect(can(viewer, rel, "essay:share")).toBe(false);
    }
  });

  it("gives an admin mentor-level access to every student", () => {
    expect(can(admin, none, "student:view")).toBe(true);
    expect(can(admin, none, "reports:write")).toBe(true);
  });

  it("ignores a relation that does not match the viewer's role", () => {
    // A parent account flagged as 'mentor' of a student (which the database never produces) still gets parent rules only.
    expect(can(parent, { ...none, mentor: true }, "notes:write")).toBe(false);
    expect(can(mentor, { ...none, parent: true }, "student:view")).toBe(false);
    expect(can(parent, { ...none, self: true }, "essay:write")).toBe(false);
  });
});
