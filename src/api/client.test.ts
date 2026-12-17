import { ApiError, createApiClient, traceIdOf } from "./client";

function respond(status: number, body: unknown): typeof fetch {
  return () =>
    Promise.resolve(
      new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }),
    );
}

describe("createApiClient", () => {
  it("returns the JSON the API sent", async () => {
    await expect(createApiClient("", respond(200, { id: "x-1" })).get("/api/v1/things/x-1")).resolves.toEqual(
      {
        id: "x-1",
      },
    );
  });

  it("turns problem details into an ApiError", async () => {
    const call = createApiClient(
      "",
      respond(400, { title: "Bad Request", detail: "name: size must be between 1 and 100" }),
    );
    await expect(call.get("/api/v1/things?name=")).rejects.toMatchObject({
      status: 400,
      detail: "name: size must be between 1 and 100",
      endpoint: "GET /api/v1/things",
      traceId: "",
    });
  });

  it("keeps the trace the API named, so a reported error points at the backend's", async () => {
    const trace = "4bf92f3577b34da6a3ce929d0e0e4736";
    const call = createApiClient("", () =>
      Promise.resolve(
        new Response("{}", { status: 503, headers: { traceresponse: `00-${trace}-00f067aa0ba902b7-01` } }),
      ),
    );
    const err = await call.get("/api/v1/things").catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ traceId: trace, status: 503 });
    expect(traceIdOf(new Response("", { headers: { traceresponse: "junk" } }))).toBe("");
  });

  it("falls back to the status text when the body is not JSON", async () => {
    const call = createApiClient("", () =>
      Promise.resolve(new Response("oops", { status: 502, statusText: "Bad Gateway" })),
    );
    await expect(call.get("/api/v1/things")).rejects.toMatchObject({ status: 502, detail: "Bad Gateway" });
  });

  it("counts a server failure or no answer against the flags in use", async () => {
    const failed = vi.fn();
    await expect(createApiClient("", respond(503, {}), failed).get("/api/v1/things")).rejects.toBeInstanceOf(
      ApiError,
    );
    expect(failed).toHaveBeenCalledTimes(1);
    await expect(
      createApiClient("", () => Promise.reject(new TypeError("offline")), failed).get("/api/v1/things"),
    ).rejects.toThrow("offline");
    expect(failed).toHaveBeenCalledTimes(2);
    await expect(createApiClient("", respond(400, {}), failed).get("/api/v1/things")).rejects.toBeInstanceOf(
      ApiError,
    );
    expect(failed).toHaveBeenCalledTimes(2); // the person's mistake, not a failure
  });
});
