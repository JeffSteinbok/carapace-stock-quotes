import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchFinnhubQuote } from "../src/finnhub.js";
import { getStockQuote } from "../src/handlers.js";
import { httpGet } from "../src/http.js";

vi.mock("../src/http.js");
const mockGet = vi.mocked(httpGet);

beforeEach(() => mockGet.mockReset());

describe("Finnhub quotes", () => {
  it("uses the quote time and sends the key in a header", async () => {
    mockGet.mockResolvedValue(JSON.stringify({ c: 261.74, pc: 259.45, t: 1582641000 }));

    const quote = await getStockQuote("aapl", { finnhubApiKey: "test-key" });

    expect(mockGet).toHaveBeenCalledWith("https://finnhub.io/api/v1/quote?symbol=AAPL", {
      "X-Finnhub-Token": "test-key",
    });
    expect(quote).toMatchObject({
      symbol: "AAPL",
      source: "finnhub",
      price: 261.74,
      timestamp: "2020-02-25T14:30:00.000Z",
    });
    expect(quote).not.toHaveProperty("market_state");
  });

  it.each([undefined, 0, "1582641000", 1e20])("reports unknown quote time for t=%s", async (t) => {
    mockGet.mockResolvedValue(JSON.stringify({ c: 261.74, t }));

    expect(await fetchFinnhubQuote("AAPL", "test-key")).toMatchObject({ timestamp: null });
  });

  it.each([undefined, null, "261.74", 0])("rejects an invalid price c=%s", async (c) => {
    mockGet.mockResolvedValue(JSON.stringify({ c }));

    expect(await fetchFinnhubQuote("AAPL", "test-key")).toMatchObject({ error: expect.any(String) });
  });

  it("keeps Yahoo fallback available when Finnhub rejects the key", async () => {
    mockGet
      .mockRejectedValueOnce(new Error("HTTP 401: Invalid token"))
      .mockResolvedValueOnce(JSON.stringify({
        chart: { result: [{ meta: { regularMarketPrice: 261.74 } }] },
      }));

    expect(await getStockQuote("AAPL", { finnhubApiKey: "test-key" })).toMatchObject({
      source: "yahoo_finance",
      price: 261.74,
    });
  });
});
