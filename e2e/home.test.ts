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
    page.getByRole("link", { name: "Create your account" }),
  ).toHaveAttribute("href", "/signup");
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "Sign in" }),
  ).toHaveAttribute("href", "/login");
  await expect(
    page.getByText("Sign in with email and a password.", {
      exact: true,
    }),
  ).toBeVisible();
});

test("the stage picker follows one idea through the stages", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const story = page.locator("#how-it-works");
  await expect(story.getByRole("heading", { level: 3, name: "Building" })).toBeVisible();
  await story.getByText("Shipped", { exact: true }).click();
  await expect(story.getByRole("heading", { level: 3, name: "Shipped" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(story.getByRole("heading", { level: 3, name: "Parked" })).toBeVisible();
});

test("the opening plays on every load, clears itself and can be skipped", async ({ page }) => {
  const mark = page.locator("[data-splash] .mark");
  const heading = page.getByRole("heading", { level: 1 });
  for (const visit of [() => page.goto("/"), () => page.reload()]) {
    await visit();
    await expect(page.locator("[data-splash]")).toHaveCount(1);
    await expect(mark).toBeHidden();
    await expect(heading).toBeVisible();
  }
  await page.reload();
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-splash]")).toHaveCount(0);
});

test("the opening is skipped with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("[data-splash] .mark")).toBeHidden({ timeout: 1 });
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
  // The nav offers a way back instead of the brand.
  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(nav.getByRole("link", { name: "StackNote" })).toHaveCount(0);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => scrollTo(0, 400));
  await nav.getByRole("link", { name: "Back" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(nav.getByRole("link", { name: "StackNote" })).toBeVisible();
});

test("privacy opened directly goes back to the landing page", async ({ page }) => {
  await page.goto("/privacy");
  await page.waitForLoadState("networkidle");
  await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Back" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Every idea");
});

test("privacy from the app goes back to the app", async ({ page }) => {
  await signUp(page, { name: "Back", email: uniqueEmail(), password: "correct-horse-battery" });
  await page.goto("/app/list");
  await page.waitForLoadState("networkidle");
  await page.getByRole("contentinfo").getByRole("link", { name: "Privacy" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Back" }).click();
  await expect(page).toHaveURL(/\/app\/list$/);
});
