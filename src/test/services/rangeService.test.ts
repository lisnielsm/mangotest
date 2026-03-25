import { fetchFixedRange, fetchNormalRange } from "@/services/rangeService";

describe("rangeService", () => {
  afterEach(() => {
    // @ts-expect-error - test-only global mutation
    global.fetch = undefined;
  });

  it("fetchNormalRange calls /api/range/normal and returns parsed JSON", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ min: 1, max: 100 }),
    });

    const res = await fetchNormalRange();
    expect(res).toEqual({ min: 1, max: 100 });
    expect(global.fetch).toHaveBeenCalledWith("/api/range/normal", {
      cache: "no-store",
    });
  });

  it("fetchNormalRange throws on non-ok response", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({}),
    });

    await expect(fetchNormalRange()).rejects.toThrow(
      "Failed to fetch normal range: 500",
    );
  });

  it("fetchFixedRange calls /api/range/fixed and returns parsed JSON", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ rangeValues: [1.99, 5.99] }),
    });

    const res = await fetchFixedRange();
    expect(res).toEqual({ rangeValues: [1.99, 5.99] });
    expect(global.fetch).toHaveBeenCalledWith("/api/range/fixed", {
      cache: "no-store",
    });
  });

  it("fetchFixedRange throws on non-ok response", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({}),
    });

    await expect(fetchFixedRange()).rejects.toThrow(
      "Failed to fetch fixed range: 404",
    );
  });
});
