import { test, expect } from "@playwright/test";

test("main navigation highlights the current page", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "Free Scriptures home" }),
  ).toHaveText("Free Scriptures");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const library = nav.getByRole("link", { name: "The library" });
  const about = nav.getByRole("link", { name: "About" });
  await expect(library).toHaveAttribute("aria-current", "page");
  await about.click();
  await expect(page).toHaveTitle("Our approach & sources · Free Scriptures");
  await expect(about).toHaveAttribute("aria-current", "page");
  await expect(about).toHaveCSS("text-decoration-line", "underline");
  await expect(
    page.getByRole("link", { name: "Return to the Library →", exact: true }),
  ).toHaveCSS("text-decoration-line", "none");
  await expect(library).not.toHaveAttribute("aria-current", "page");
  await library.click();
  await expect(library).toHaveAttribute("aria-current", "page");
  await expect(about).not.toHaveAttribute("aria-current", "page");
});

test("find a text, change language, navigate, and resume a saved verse", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Words carried through generations." }),
  ).toBeVisible();
  await page.getByRole("searchbox").fill("quran");
  await expect(page.locator(".book-card")).toHaveCount(1);
  await page.locator(".book-card").click();
  await expect(page.locator(".verse")).toHaveCount(7);
  await page.getByLabel("Language & edition").selectOption("ar");
  await expect(page.locator(".passage [lang=ar]")).toHaveAttribute(
    "dir",
    "rtl",
  );
  await page.getByLabel("Save place at ayah 3", { exact: true }).click();
  await expect(page).toHaveURL(/#verse-3/);
  await page.getByRole("link", { name: "All texts", exact: true }).click();
  await page.getByRole("link", { name: "Continue reading" }).click();
  await expect(page).toHaveURL(/edition=ar/);
  await expect(page.locator(".verse")).toHaveCount(7);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.locator(".verse")).toHaveCount(286);
  await page.getByLabel("Language & edition").selectOption("en");
  await expect(page).toHaveURL(/chapter=2/);
  await expect(page.locator(".verse")).toHaveCount(286);
  await page.getByLabel("Jump to verse").selectOption("255");
  await expect(page).toHaveURL(/#verse-255/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});
test("all texts open, original languages work, invalid chapters recover", async ({
  page,
}) => {
  for (const [id, ed] of [
    ["gita", "sa"],
    ["bible", "grc"],
    ["torah", "original"],
    ["dhammapada", "pli"],
    ["gathas", "ae"],
    ["heart-sutra", "sa"],
    ["isha-upanishad", "sa"],
    ["kena-upanishad", "sa"],
    ["japji", "pa"],
    ["tao", "zh"],
  ]) {
    await page.goto(`/read/${id}?edition=${ed}`);
    await expect(page.locator(".verse").first()).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
  await page.goto("/read/gita?chapter=99999");
  await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
  await page.getByRole("button", { name: "Go to the beginning" }).click();
  await expect(page.locator(".verse").first()).toBeVisible();
});
test("homepage has no overflow and can clear filters", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await expect(page.locator(".book-card")).toHaveCount(11);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.screenshot({
    path: `test-results/library-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page.getByRole("searchbox").fill("nonexistent");
  await expect(
    page.getByRole("heading", { name: "No texts found" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Show all texts" }).click();
  await expect(page.locator(".book-card")).toHaveCount(11);
});

test("blocked device storage does not block reading", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Storage disabled");
      },
    });
  });
  await page.goto("/read/gita");
  await expect(page.locator(".verse").first()).toBeVisible();
  await page.getByLabel("Save place at verse 1", { exact: true }).click();
  await expect(page.getByRole("status")).toContainText(
    "Device storage is unavailable",
  );
  await page.getByRole("button", { name: "Larger text" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.locator(".passage h2")).toHaveText("Chapter 2");
});

test("warm dark palette is the default even with a light system preference", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(30, 24, 22)",
  );
  await expect(page.locator("body")).toHaveCSS("color", "rgb(246, 234, 216)");
});

test("scrolling updates a saved verse independently in each text", async ({
  page,
}) => {
  await page.goto("/read/bible");
  const verse = page.locator("#verse-12");
  await expect(verse).toBeVisible();
  await verse.evaluate((element) =>
    window.scrollBy({
      top: element.getBoundingClientRect().top - innerHeight / 3 + 2,
      behavior: "instant",
    }),
  );
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("sacred-places") ?? "[]")[0]?.verse,
      ),
    )
    .toBe("12");
  await page.goto("/read/japji?edition=pa&chapter=39");
  await expect(page.getByRole("heading", { name: "Pauri 38" })).toBeVisible();
  await page.getByRole("link", { name: "All texts", exact: true }).click();
  const bible = page.getByRole("link", { name: "Continue reading Bible" });
  const japji = page.getByRole("link", {
    name: "Continue reading Japji Sahib",
  });
  await expect(bible).toHaveText(/Genesis · Chapter 1 · Verse 12/);
  await expect(japji).toHaveText(/Pauri 38/);
  await page
    .getByRole("button", { name: "Forget saved place in Japji Sahib" })
    .click();
  await expect(japji).toHaveCount(0);
  await page.reload();
  await expect(japji).toHaveCount(0);
  await bible.click();
  await expect(page).toHaveURL(/#verse-12$/);
  await expect(verse).toBeInViewport();
});

test("a saved place from the earlier release carries over", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "yes");
    localStorage.setItem(
      "sacred-place",
      JSON.stringify({
        id: "bible",
        edition: "en",
        book: 1,
        chapter: 1,
        verse: "14",
        label: "Genesis · Chapter 1 · 14",
        title: "Bible",
      }),
    );
  });
  await page.goto("/");
  const saved = page.getByRole("link", { name: "Continue reading Bible" });
  await expect(saved).toHaveText(/Genesis · Chapter 1 · Verse 14/);
  await saved.click();
  await expect(page).toHaveURL(/#verse-14$/);
  await expect(page.locator("#verse-14")).toBeInViewport();
  await page.getByRole("link", { name: "All texts", exact: true }).click();
  await expect(saved).toHaveText(/Verse 14/);
});

test("new works have source entries and the Gathas keep Yasna chapter numbers", async ({
  page,
}) => {
  await page.goto("/about");
  for (const id of [
    "heart-sutra",
    "isha-upanishad",
    "kena-upanishad",
    "gathas",
  ]) {
    const source = page
      .locator(".source-block")
      .filter({ has: page.locator(`a[href="/read/${id}"]`) });
    await expect(source.locator("li a")).toHaveCount(2);
  }
  await page.goto("/read/gathas");
  await page
    .getByRole("combobox", { name: "Gatha", exact: true })
    .selectOption({ label: "Vahishtoishti Gatha" });
  await expect(page.getByRole("heading", { name: "Yasna 53" })).toBeVisible();
  await expect(page.locator(".verse")).toHaveCount(9);
  await page.getByLabel("Language & edition").selectOption("ae");
  await expect(page.locator('.passage [lang="ae-Latn"] .verse')).toHaveCount(9);
  await page.getByLabel("Jump to stanza").selectOption("9");
  await expect(page).toHaveURL(/#verse-9$/);
});
