import { jest } from "@jest/globals";

const actualFetchModule: any = await import("@continuedev/fetch");
const mockFetchWithRequestOptions = jest.fn<() => Promise<Response>>();

jest.unstable_mockModule("@continuedev/fetch", () => ({
  ...actualFetchModule,
  fetchwithRequestOptions: mockFetchWithRequestOptions,
}));

function makeResponse(
  status: number,
  body: string,
  headers: Record<string, string> = {},
) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: "",
    url: "https://api.test-api-dummy.com/v1/chat/completions",
    headers: {
      get: (name: string) =>
        headers[name] ?? headers[name.toLowerCase()] ?? null,
    },
    text: async () => body,
  } as unknown as Response;
}

describe("BaseLLM.fetch retry on HTTP errors", () => {
  beforeEach(() => {
    mockFetchWithRequestOptions.mockReset();
  });

  it("retries on HTTP 429 and succeeds once the server recovers", async () => {
    mockFetchWithRequestOptions
      .mockResolvedValueOnce(makeResponse(429, "Too Many Requests"))
      .mockResolvedValueOnce(makeResponse(200, "ok"));

    const { BaseLLM } = await import(".");

    class DummyLLM extends BaseLLM {
      static providerName = "openai" as const;
    }
    const llm = new DummyLLM({ model: "dummy-model" });

    const resp = await llm.fetch(
      "https://api.test-api-dummy.com/v1/chat/completions",
      { method: "POST" },
    );

    expect(resp.status).toBe(200);
    expect(mockFetchWithRequestOptions).toHaveBeenCalledTimes(2);
  }, 10000);

  it("gives up after repeated HTTP 429 responses", async () => {
    mockFetchWithRequestOptions.mockResolvedValue(
      makeResponse(429, "Too Many Requests"),
    );

    const { BaseLLM } = await import(".");

    class DummyLLM extends BaseLLM {
      static providerName = "openai" as const;
    }
    const llm = new DummyLLM({ model: "dummy-model" });

    await expect(
      llm.fetch("https://api.test-api-dummy.com/v1/chat/completions", {
        method: "POST",
      }),
    ).rejects.toThrow(/Failed to make API call/);
    expect(mockFetchWithRequestOptions).toHaveBeenCalledTimes(5);
  }, 20000);
});
