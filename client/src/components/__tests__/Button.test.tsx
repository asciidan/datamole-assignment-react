import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Button, type ButtonVariant } from "../Button";

describe("Button", () => {
    it("defaults to type='button' and renders accessible children", () => {
        render(<Button>Save</Button>);

        const button = screen.getByRole("button", { name: "Save" });
        expect(button).toHaveAttribute("type", "button");
    });

    it("supports explicit submit and reset types", () => {
        render(
            <>
                <Button type="submit">Submit</Button>
                <Button type="reset">Reset</Button>
            </>
        );

        expect(screen.getByRole("button", { name: "Submit" })).toHaveAttribute("type", "submit");
        expect(screen.getByRole("button", { name: "Reset" })).toHaveAttribute("type", "reset");
    });

    it("invokes onClick when clicked", async () => {
        const user = userEvent.setup();
        const handleClick = vi.fn();

        render(<Button onClick={handleClick}>Add item</Button>);
        await user.click(screen.getByRole("button", { name: "Add item" }));

        expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it("does not invoke onClick when disabled", async () => {
        const user = userEvent.setup();
        const handleClick = vi.fn();

        render(
            <Button disabled onClick={handleClick}>
                Disabled
            </Button>
        );

        const button = screen.getByRole("button", { name: "Disabled" });
        expect(button).toBeDisabled();

        await user.click(button);
        expect(handleClick).not.toHaveBeenCalled();
    });

    it("supports aria-label and round icon button shape", () => {
        render(
            <Button variant="primary" size="md" shape="round" aria-label="Add todo item">
                +
            </Button>
        );

        const button = screen.getByRole("button", { name: "Add todo item" });
        expect(button.className).toContain("primary");
        expect(button.className).toContain("round");
    });

    it.each<ButtonVariant>(["primary", "secondary", "ghost", "danger"])("applies variant class for %s", (variant) => {
        render(<Button variant={variant}>{variant}</Button>);

        const button = screen.getByRole("button", { name: variant });
        expect(button.className).toContain(variant);
    });
});
