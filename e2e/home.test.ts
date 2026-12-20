import { expect, test } from "@playwright/test";
import { signUp, uniqueClientIp, uniqueEmail } from "./helpers";

test.beforeEach(async ({ context }) => {
  await context.setExtraHTTPHeaders({ "x-forwarded-for": uniqueClientIp() });
});

test("signed-out home links to the auth pages", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Get started" })).toHaveAttribute(
    "href",
    "/signup",
  );
  await expect(
    page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "Sign in" }),
  ).toHaveAttribute("href", "/login");
  await expect(
    page.getByRole("link", { name: "Sign in to start" }),
  ).toHaveAttribute("href", "/login");
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "Sign in" }),
  ).toHaveAttribute("href", "/login");
  await expect(
    page.getByText("Sign in with Google, or with email and a password.", {
      exact: true,
    }),
  ).toBeVisible();
});

test("signed-in home shows Open app", async ({ page }) => {
  await signUp(page, {
    name: "Ada Lovelace",
    email: uniqueEmail(),
    password: "correct-horse-battery",
  });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(nav.getByRole("link", { name: "Open app" })).toHaveAttribute(
    "href",
    "/app",
  );
  await expect(nav.getByRole("link", { name: "Sign in" })).toHaveCount(0);
});

test("demo routes are gone", async ({ page }) => {
  const response = await page.goto("/demo/better-auth");
  expect(response?.status()).toBe(404);
});

test("footer links to the privacy page", async ({ page }) => {
  await page.goto("/");
  const privacy = page.getByRole("contentinfo").getByRole("link", { name: "Privacy" });
  await expect(privacy).toHaveAttribute("href", "/privacy");
  await privacy.click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole("heading", { level: 1, name: "Privacy" })).toBeVisible();
});
