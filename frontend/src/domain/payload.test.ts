import { describe, expect, it } from "vitest";
import { buildCreatePrescriptionInput } from "./payload";

describe("create prescription payload", () => {
  it("sends only the P1-01 patient and medicine fields", () => {
    const payload = buildCreatePrescriptionInput("  Sarah Wilson (demo) ", " Amoxicillin 500 mg ");
    expect(payload).toEqual({
      patientName: "Sarah Wilson (demo)",
      drugName: "Amoxicillin 500 mg",
    });
    expect(Object.keys(payload).sort()).toEqual(["drugName", "patientName"]);
  });
});
