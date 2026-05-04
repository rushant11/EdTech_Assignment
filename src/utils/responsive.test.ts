import { rf, rh, rw } from "@/utils/responsive";

describe("responsive helpers", () => {
  it("returns scaled width", () => {
    expect(rw(20)).toBeGreaterThan(0);
  });

  it("returns scaled height", () => {
    expect(rh(20)).toBeGreaterThan(0);
  });

  it("returns scaled font with minimum", () => {
    expect(rf(1)).toBeGreaterThanOrEqual(12);
  });
});
