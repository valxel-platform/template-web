import { expect, test } from "@playwright/test";

// The template's example journey (removed in a product's repo: .valxel/examples.yaml).

test("a signed-in person can get a greeting", async ({ page }) => {
  await page.route("**/auth/me", (route) =>
    route.fulfill({ json: { authenticated: true, sub: "u1", name: "Ada" } }),
  );
  await page.route("**/api/v1/greetings?*", (route) => route.fulfill({ json: { message: "Hello, Ada!" } }));
  await page.goto("/");
  await expect(page.getByText("Signed in as Ada")).toBeVisible();
  await page.getByLabel("Your name").fill("Ada");
  await page.getByRole("button", { name: "Greet me" }).click();
  await expect(page.getByRole("status")).toContainText("Ada");
});
