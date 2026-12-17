import { createApiClient } from "./client";

// The template's example call (removed in a product's repo: .valxel/examples.yaml).
describe("greeting", () => {
  it("asks the API to greet the name, escaped", async () => {
    const seen: string[] = [];
    const client = createApiClient("", (input) => {
      seen.push(input as string);
      return Promise.resolve(new Response(JSON.stringify({ message: "Hello, Ada & Bo!" }), { status: 200 }));
    });
    await expect(client.greeting("Ada & Bo")).resolves.toEqual({ message: "Hello, Ada & Bo!" });
    expect(seen).toEqual(["/api/v1/greetings?name=Ada%20%26%20Bo"]);
  });
});
