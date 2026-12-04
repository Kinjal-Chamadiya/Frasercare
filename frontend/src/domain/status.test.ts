import { describe, expect, it } from "vitest";
import { nextStatus, statusLabel } from "./status";

describe("prescription status", () => {
  it("moves pending to in progress, then completed", () => {
    expect(nextStatus("Pending")).toBe("InProgress");
    expect(nextStatus("InProgress")).toBe("Completed");
    expect(nextStatus("Completed")).toBeNull();
  });

  it("uses readable labels", () => {
    expect(statusLabel("Pending")).toBe("Pending");
    expect(statusLabel("InProgress")).toBe("In Progress");
    expect(statusLabel("Completed")).toBe("Completed");
  });
});
