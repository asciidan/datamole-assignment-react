import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const SEEDED_LABELS_IN_ORDER = [
    "Tellus Risus",
    "Parturient Fusce Ipsum Ultricies Mollis",
    "Sem Amet Elit",
    "Mattis Ullamcorper Malesuada Euismod",
];

const WCAG_AA_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

test.describe("Todo application end-to-end and accessibility verification", () => {
    test("loads seeded items in F7 order, shows F8 counts, anchors Footer (B2), and aligns Header button (UI1)", async ({
        page,
    }) => {
        await page.goto("/");

        const labels = page.locator("[data-done] label");
        await expect(labels).toHaveCount(SEEDED_LABELS_IN_ORDER.length);
        await expect(labels).toHaveText(SEEDED_LABELS_IN_ORDER);

        const footer = page.locator("footer");
        await expect(footer).toContainText("Todo: 3");
        await expect(footer).toContainText("Done: 1");

        const main = page.locator("main");
        const mainBox = await main.boundingBox();
        const footerBox = await footer.boundingBox();
        expect(mainBox).not.toBeNull();
        expect(footerBox).not.toBeNull();

        const mainBottomInset = await main.evaluate((element) => {
            const style = window.getComputedStyle(element);
            return Number.parseFloat(style.paddingBottom) + Number.parseFloat(style.borderBottomWidth);
        });

        const expectedFooterBottom = mainBox!.y + mainBox!.height - mainBottomInset;
        expect(Math.abs(footerBox!.y + footerBox!.height - expectedFooterBottom)).toBeLessThanOrEqual(2);

        const headingBox = await page.getByRole("heading", { level: 1 }).boundingBox();
        const addButtonBox = await page.getByRole("button", { name: "Add todo item" }).boundingBox();
        expect(headingBox).not.toBeNull();
        expect(addButtonBox).not.toBeNull();
        expect(addButtonBox!.x).toBeGreaterThan(headingBox!.x + headingBox!.width);
    });

    test("supports full CRUD lifecycle with S1 mark-done, uncheck, delete, and reload persistence", async ({
        page,
    }) => {
        await page.goto("/");
        await expect(page.locator("[data-done] label")).toHaveCount(SEEDED_LABELS_IN_ORDER.length);

        const addButton = page.getByRole("button", { name: "Add todo item" });
        await addButton.click();

        const input = page.getByLabel("Todo item label");
        await expect(input).toBeFocused();
        await input.fill("E2E verification task");
        await input.press("Enter");

        const labels = page.locator("[data-done] label");
        await expect(labels.first()).toHaveText("E2E verification task");
        await expect(page.locator("footer")).toContainText("Todo: 4");
        await expect(page.locator("footer")).toContainText("Done: 1");

        await page.reload();
        await expect(labels.first()).toHaveText("E2E verification task");
        await expect(page.locator("footer")).toContainText("Todo: 4");
        await expect(page.locator("footer")).toContainText("Done: 1");

        const createdRow = page.locator("[data-done]").filter({ hasText: "E2E verification task" });
        await createdRow.hover();
        await createdRow.getByRole("button", { name: "Edit E2E verification task" }).click();

        const editInput = page.getByLabel("Todo item label");
        await expect(editInput).toBeFocused();
        await editInput.fill("E2E edited task");
        await editInput.press("Enter");

        await expect(labels.first()).toHaveText("E2E edited task");
        await page.reload();
        await expect(labels.first()).toHaveText("E2E edited task");

        const doneResponsePromise = page.waitForResponse(
            (response) => response.request().method() === "POST" && /\/items\/\d+\/done$/.test(response.url())
        );
        await page.getByRole("checkbox", { name: "E2E edited task" }).click();
        const doneResponse = await doneResponsePromise;
        expect(doneResponse.status()).toBe(200);
        const doneBody = (await doneResponse.json()) as { isDone: boolean; finishedAt: unknown };
        expect(doneBody.isDone).toBe(true);
        expect(typeof doneBody.finishedAt).toBe("number");
        expect(doneBody.finishedAt as number).toBeGreaterThan(0);

        const completedRow = page.locator('[data-done="true"]').filter({ hasText: "E2E edited task" });
        await expect(completedRow).toBeVisible();
        await expect(page.locator("footer")).toContainText("Todo: 3");
        await expect(page.locator("footer")).toContainText("Done: 2");

        const uncheckResponsePromise = page.waitForResponse(
            (response) => response.request().method() === "PATCH" && /\/items\/\d+$/.test(response.url())
        );
        await page.getByRole("checkbox", { name: "E2E edited task" }).click();
        const uncheckResponse = await uncheckResponsePromise;
        expect(uncheckResponse.status()).toBe(200);
        const uncheckBody = (await uncheckResponse.json()) as { isDone: boolean; finishedAt: unknown };
        expect(uncheckBody.isDone).toBe(false);
        expect(uncheckBody.finishedAt).toBeNull();

        const reopenedRow = page.locator('[data-done="false"]').filter({ hasText: "E2E edited task" });
        await expect(reopenedRow).toBeVisible();
        await expect(page.locator("footer")).toContainText("Todo: 4");
        await expect(page.locator("footer")).toContainText("Done: 1");

        await reopenedRow.hover();
        await reopenedRow.getByRole("button", { name: "Delete E2E edited task" }).click();
        await expect(page.getByText('Delete "E2E edited task"?')).toBeVisible();
        await expect(page.getByRole("button", { name: "Cancel delete E2E edited task" })).toBeFocused();

        await page.keyboard.press("Escape");
        await expect(page.getByText('Delete "E2E edited task"?')).toHaveCount(0);
        await expect(reopenedRow.getByRole("button", { name: "Delete E2E edited task" })).toBeFocused();
        await expect(page.locator("[data-done] label")).toHaveCount(SEEDED_LABELS_IN_ORDER.length + 1);

        await reopenedRow.getByRole("button", { name: "Delete E2E edited task" }).click();
        await expect(page.getByRole("button", { name: "Cancel delete E2E edited task" })).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(page.getByRole("button", { name: "Confirm delete E2E edited task" })).toBeFocused();
        await page.keyboard.press("Enter");

        await expect(page.locator("[data-done] label")).toHaveCount(SEEDED_LABELS_IN_ORDER.length);
        await expect(page.locator("footer")).toContainText("Todo: 3");
        await expect(page.locator("footer")).toContainText("Done: 1");

        await page.reload();
        await expect(page.locator("[data-done] label")).toHaveText(SEEDED_LABELS_IN_ORDER);
        await expect(page.locator("footer")).toContainText("Todo: 3");
        await expect(page.locator("footer")).toContainText("Done: 1");
    });

    test("reveals right-aligned ListItem actions on hover and keyboard focus, and restores focus on Escape", async ({
        page,
    }) => {
        await page.goto("/");
        await expect(page.locator("[data-done] label")).toHaveCount(SEEDED_LABELS_IN_ORDER.length);
        await page.mouse.move(0, 0);

        const firstItem = page.locator("[data-done]").first();
        const firstLabel = firstItem.locator("label");
        const firstEditButton = firstItem.getByRole("button", { name: "Edit Tellus Risus" });
        const actionsContainer = firstEditButton.locator("..");

        const labelBox = await firstLabel.boundingBox();
        const actionsBox = await actionsContainer.boundingBox();
        expect(labelBox).not.toBeNull();
        expect(actionsBox).not.toBeNull();
        expect(actionsBox!.x).toBeGreaterThanOrEqual(labelBox!.x + labelBox!.width);

        await expect(actionsContainer).toHaveCSS("opacity", "0");

        await firstItem.hover();
        await expect(actionsContainer).toHaveCSS("opacity", "1");

        await page.mouse.move(0, 0);
        await expect(actionsContainer).toHaveCSS("opacity", "0");

        const addButton = page.getByRole("button", { name: "Add todo item" });
        await addButton.focus();
        await page.keyboard.press("Tab");
        await expect(actionsContainer).toHaveCSS("opacity", "1");

        await page.keyboard.press("Tab");
        await expect(firstEditButton).toBeFocused();
        await expect(actionsContainer).toHaveCSS("opacity", "1");

        await page.keyboard.press("Enter");
        const editInput = page.getByLabel("Todo item label");
        await expect(editInput).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(editInput).toHaveCount(0);
        await expect(firstEditButton).toBeFocused();

        await addButton.click();
        const addInput = page.getByLabel("Todo item label");
        await expect(addInput).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(addInput).toHaveCount(0);
        await expect(addButton).toBeFocused();
    });

    test("passes WCAG 2.1 AA axe-core checks on resting state and open Header add form", async ({ page }) => {
        await page.goto("/");
        await expect(page.locator("[data-done] label")).toHaveCount(SEEDED_LABELS_IN_ORDER.length);

        const restingResults = await new AxeBuilder({ page }).withTags(WCAG_AA_TAGS).analyze();
        expect(restingResults.violations).toEqual([]);

        await page.getByRole("button", { name: "Add todo item" }).click();
        await expect(page.getByLabel("Todo item label")).toBeVisible();

        const formOpenResults = await new AxeBuilder({ page }).withTags(WCAG_AA_TAGS).analyze();
        expect(formOpenResults.violations).toEqual([]);

        await page.keyboard.press("Escape");
        const firstItem = page.locator("[data-done]").first();
        await firstItem.hover();
        await firstItem.getByRole("button", { name: "Delete Tellus Risus" }).click();
        await expect(page.getByText('Delete "Tellus Risus"?')).toBeVisible();

        const deleteConfirmResults = await new AxeBuilder({ page }).withTags(WCAG_AA_TAGS).analyze();
        expect(deleteConfirmResults.violations).toEqual([]);
    });

    test("reflows cleanly at 360x740 without horizontal overflow", async ({ page }) => {
        await page.setViewportSize({ width: 360, height: 740 });
        await page.goto("/");
        await expect(page.locator("[data-done] label")).toHaveCount(SEEDED_LABELS_IN_ORDER.length);

        const hasHorizontalOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth > document.documentElement.clientWidth
        );
        expect(hasHorizontalOverflow).toBe(false);
    });

    test("proxies Swagger UI at /docs/ with zero console or page errors", async ({ page }) => {
        const consoleErrors: string[] = [];
        const pageErrors: string[] = [];

        page.on("console", (message) => {
            if (message.type() === "error") {
                consoleErrors.push(message.text());
            }
        });
        page.on("pageerror", (error) => {
            pageErrors.push(error.message);
        });

        await page.goto("/docs/");
        await expect(page.getByText("Todo Application API")).toBeVisible();
        expect(consoleErrors).toEqual([]);
        expect(pageErrors).toEqual([]);
    });
});
