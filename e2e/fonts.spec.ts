import { WEB_URL } from "./support/env";
import { expect, test } from "./support/fixtures";

test("as fontes vêm junto com o app, sem depender de servidores externos", async ({ page, context }) => {
  const external: string[] = [];
  await context.route(
    (url) => url.origin !== new URL(WEB_URL).origin,
    (route) => {
      external.push(route.request().url());
      return route.abort();
    },
  );

  await page.goto("/auth");
  await expect(page.getByRole("button", { name: "Entrar" })).toBeVisible();

  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return Array.from(document.fonts)
      .filter((font) => font.status === "loaded")
      .map((font) => font.family.replace(/["']/g, ""));
  });
  expect(loaded).toContain("Outfit");
  expect(external.filter((url) => /fonts\./.test(url))).toEqual([]);
});
