import { expect, test } from "@playwright/test";

const ROUTES = [
  "/",
  "/about",
  "/tech-stack",
  "/nextup",
  "/projects",
  "/content",
  "/articles",
];

test.describe("Portfolio E2E", () => {
  test("all routes load with HTTP 200 and zero console/page errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(msg.text());
      }
    });

    for (const route of ROUTES) {
      const res = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(res?.status(), `${route} status`).toBe(200);
      await expect(page.locator("main")).toBeVisible();
    }

    expect(errors, "Console/page errors").toEqual([]);
  });

  test("home sections (About, Tech Stack, Side projects, Content) reveal promptly on scroll and after reload", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const sectionIds = [
      "#about-heading",
      "#tech-stack-heading",
      "#projects-heading",
      "#content-heading",
    ];

    for (const selector of sectionIds) {
      const heading = page.locator(selector);
      await heading.scrollIntoViewIfNeeded();
      await expect(heading).toBeVisible();

      const revealParent = heading.locator(
        "xpath=ancestor::div[contains(@class, 'reveal')]"
      );
      await expect(revealParent).toHaveClass(/is-in/);
      await expect(revealParent).toHaveCSS("opacity", "1");
    }

    await page.reload({ waitUntil: "domcontentloaded" });
    for (const selector of sectionIds) {
      const heading = page.locator(selector);
      await heading.scrollIntoViewIfNeeded();
      const revealParent = heading.locator(
        "xpath=ancestor::div[contains(@class, 'reveal')]"
      );
      await expect(revealParent).toHaveClass(/is-in/);
      await expect(revealParent).toHaveCSS("opacity", "1");
    }
  });

  test("orbital lines and twinkling stars are actively animated", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const orbitLineAnim = await page
      .locator(".orbits-lines")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(orbitLineAnim).toContain("orbitsDrift");

    const starAnim = await page
      .locator(".orbit-star-twinkle")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(starAnim).toContain("sparkleTwinkle");
  });

  test("interactive filter tabs work on Speaking and Content", async ({
    page,
  }) => {
    await page.goto("/content", { waitUntil: "load" });
    const rows = page.locator(".content-row");
    const allCount = await rows.count();
    expect(allCount).toBeGreaterThan(5);

    const articlesTab = page.getByRole("tab", { name: /articles/i });
    await articlesTab.click();
    await expect(articlesTab).toHaveAttribute("aria-selected", "true");
    await expect(rows).not.toHaveCount(allCount);
    const articleCount = await rows.count();
    expect(articleCount).toBeGreaterThan(0);

    const videosTab = page.getByRole("tab", { name: /videos/i });
    await videosTab.click();
    await expect(videosTab).toHaveAttribute("aria-selected", "true");
    await expect(rows).toHaveCount(allCount - articleCount);
  });

  test("mobile layout matches reference on 390px viewport", async ({
    page,
    browserName,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "Mobile-only layout check");
    void browserName;

    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect(page.locator(".header-contact-wrap")).toBeHidden();

    const thumb = page.locator(".content-mobile-thumb").first();
    await thumb.scrollIntoViewIfNeeded();
    await expect(thumb).toBeVisible();

    const propsDirection = await page
      .locator(".props-stage")
      .evaluate((el) => getComputedStyle(el).flexDirection);
    expect(propsDirection).toBe("row");

    await page.goto("/about", { waitUntil: "domcontentloaded" });
    const portraitMarginTop = await page
      .locator(".about-portrait")
      .evaluate((el) => parseFloat(getComputedStyle(el).marginTop));
    expect(portraitMarginTop).toBeLessThan(0);
  });
});
