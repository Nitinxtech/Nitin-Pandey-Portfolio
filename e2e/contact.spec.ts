import { test, expect } from "@playwright/test";

test("the letter form succeeds when the API returns ok (mocked)", async ({ page }) => {
  await page.route("**/api/contact", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true }),
    });
  });

  await page.goto("/");
  await page.locator("#contact").scrollIntoViewIfNeeded();

  await page.getByLabel("Your message").fill("I would love to talk about a role on your team.");
  await page.getByLabel("Your name").fill("Ada Lovelace");
  await page.getByLabel("Your email").fill("ada@example.com");
  await page.getByRole("button", { name: /seal/i }).click();

  await expect(page.getByText("Your letter is on its way")).toBeVisible({ timeout: 5000 });
});

test("the letter form shows a friendly error and a mailto fallback on failure (mocked)", async ({
  page,
}) => {
  await page.route("**/api/contact", async (route) => {
    await route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ ok: false, message: "The letter could not be sent." }),
    });
  });

  await page.goto("/");
  await page.locator("#contact").scrollIntoViewIfNeeded();

  await page.getByLabel("Your message").fill("I would love to talk about a role on your team.");
  await page.getByLabel("Your name").fill("Ada Lovelace");
  await page.getByLabel("Your email").fill("ada@example.com");
  await page.getByRole("button", { name: /seal/i }).click();

  await expect(page.getByText("The letter could not be sent.")).toBeVisible({ timeout: 5000 });
  await expect(page.getByRole("link", { name: /email me directly/i })).toHaveAttribute(
    "href",
    /^mailto:/
  );
});

test("the letter form validates client-side before sending", async ({ page }) => {
  let called = false;
  await page.route("**/api/contact", async (route) => {
    called = true;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true }),
    });
  });

  await page.goto("/");
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: /seal/i }).click();

  expect(called).toBe(false);
});
