import { afterEach, describe, expect, it, vi } from "vitest";
import { lookupFundByCode } from "@/server/services/fund-lookup";

describe("lookupFundByCode", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns fund name and nav from quote service", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        'jsonpgz({"fundcode":"161725","name":"招商中证白酒指数(LOF)A","jzrq":"2026-05-28","dwjz":"0.5689"});',
        { status: 200 },
      ),
    );

    const result = await lookupFundByCode("161725");

    expect(result.fundName).toBe("招商中证白酒指数(LOF)A");
    expect(result.nav).toBeCloseTo(0.5689, 6);
    expect(result.navDate).toBe("2026-05-28");
  });

  it("falls back to fund name service when quote service fails", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("", { status: 503 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            Datas: [{ CODE: "161725", NAME: "招商中证白酒指数(LOF)A" }],
          }),
          { status: 200 },
        ),
      );

    const result = await lookupFundByCode("161725");

    expect(result.fundName).toBe("招商中证白酒指数(LOF)A");
    expect(result.nav).toBeNull();
    expect(result.navDate).toBeNull();
  });

  it("returns empty result for invalid code", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const result = await lookupFundByCode("ABC001");
    expect(result).toEqual({
      fundCode: "ABC001",
      fundName: null,
      nav: null,
      navDate: null,
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
