import { expect, test } from "@playwright/test";

test("the packaged Next sample renders and repeats a streamed cited report", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/agent");
  await page.getByRole("link", { name: "Try the Vercel AI SDK UI example" }).click();
  await expect(page.getByRole("heading", { name: "Streamed evidence review" })).toBeVisible();

  await page.getByRole("button", { name: "Run sample review" }).click();
  const report = page.getByRole("heading", { name: "Evidence review", exact: true });
  await expect(report).toBeVisible();
  await page.getByText("Inspect 2 sources", { exact: true }).click();
  await expect(page.getByRole("link", { name: "AG-UI event reference" })).toHaveAttribute(
    "href", "https://docs.ag-ui.com/concepts/events",
  );
  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(overflow).toBe(false);
  const secondRequest = page.waitForResponse("**/api/agent-fixture");
  await page.getByRole("button", { name: "Run again" }).click();
  expect((await secondRequest).ok()).toBe(true);
  await expect(report).toBeVisible();
});

test("the sample recovers from a failed transport", async ({ page }) => {
  await page.route("**/api/agent-fixture", (route) => route.abort(), { times: 1 });
  await page.goto("/agent/ai-sdk");
  const run = page.getByRole("button", { name: "Run sample review" });
  await run.click();
  const streamError = page.getByRole("region", { name: "Review request" }).getByRole("alert");
  await expect(streamError).toContainText("The stream was interrupted");
  await run.click();
  await expect(page.getByRole("heading", { name: "Evidence review", exact: true })).toBeVisible();
  await expect(streamError).toHaveCount(0);
});
