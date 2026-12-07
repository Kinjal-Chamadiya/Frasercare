import { describe, expect, it } from "vitest";
import { defaultHours, isPostalCode, validateContact, validateHours } from "./pharmacy";

describe("pharmacy validation", () => {
  it("accepts a Canadian postal code and rejects a drug-style code", () => {
    expect(isPostalCode("v6z1l2")).toBe(true);
    expect(isPostalCode("V6Z 1L2")).toBe(true);
    expect(isPostalCode("12345")).toBe(false);
  });

  it("requires the legal name and a valid closing time", () => {
    const errors = validateContact({
      legalName: " ",
      operatingName: "FraserCare Pharmacy",
      phone: "604-555-0100",
      fax: "",
      email: "pharmacy@example.com",
      addressLine1: "1000 Granville Street",
      city: "Vancouver",
      province: "BC",
      postalCode: "V6Z 1L2",
      regulatoryId: "BCP123456",
      pharmacistInCharge: "Dr. Michael Carter",
      timeZone: "America/Vancouver",
    });
    expect(errors.legalName).toBeTruthy();

    const hours = defaultHours();
    const monday = hours[0];
    if (!monday) throw new Error("Monday is missing.");
    monday.closesAt = "08:00";
    expect(validateHours(hours)).toMatch(/Monday/);
  });
});
