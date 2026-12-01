import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Form } from "../Form";

describe("Form", () => {
    it("renders input with initialValue and accessible Save/Cancel buttons", () => {
        render(<Form initialValue="Buy milk" onSubmit={vi.fn()} onCancel={vi.fn()} />);

        expect(screen.getByRole("textbox", { name: "Todo item label" })).toHaveValue("Buy milk");
        expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("type", "submit");
        expect(screen.getByRole("button", { name: "Cancel" })).toHaveAttribute("type", "reset");
    });

    it("submits trimmed label when Save is clicked", async () => {
        const user = userEvent.setup();
        const handleSubmit = vi.fn();

        render(<Form initialValue="" onSubmit={handleSubmit} onCancel={vi.fn()} />);

        const input = screen.getByRole("textbox", { name: "Todo item label" });
        await user.type(input, "  Write unit tests  ");
        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(handleSubmit).toHaveBeenCalledTimes(1);
        expect(handleSubmit).toHaveBeenCalledWith("Write unit tests");
    });

    it("ignores blank or whitespace-only submissions", async () => {
        const user = userEvent.setup();
        const handleSubmit = vi.fn();

        render(<Form initialValue="   " onSubmit={handleSubmit} onCancel={vi.fn()} />);

        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(handleSubmit).not.toHaveBeenCalled();
    });

    it("calls onCancel when Cancel button is clicked", async () => {
        const user = userEvent.setup();
        const handleCancel = vi.fn();

        render(<Form initialValue="Initial" onSubmit={vi.fn()} onCancel={handleCancel} />);

        await user.click(screen.getByRole("button", { name: "Cancel" }));

        expect(handleCancel).toHaveBeenCalledTimes(1);
    });

    it("calls onCancel when Escape key is pressed inside the form", async () => {
        const user = userEvent.setup();
        const handleCancel = vi.fn();

        render(<Form initialValue="Initial" onSubmit={vi.fn()} onCancel={handleCancel} />);

        const input = screen.getByRole("textbox", { name: "Todo item label" });
        await user.click(input);
        await user.keyboard("{Escape}");

        expect(handleCancel).toHaveBeenCalledTimes(1);
    });
});
