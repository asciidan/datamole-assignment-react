import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Header } from "../Header";

describe("Header", () => {
    it("renders the heading and add button by default", () => {
        render(<Header onItemAdd={vi.fn()}>To Do app</Header>);

        expect(screen.getByRole("heading", { level: 1, name: "To Do app" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Add todo item" })).toBeInTheDocument();
        expect(screen.queryByRole("textbox", { name: "Todo item label" })).not.toBeInTheDocument();
    });

    it("toggles to Form, submits trimmed label to onItemAdd, and returns to add button", async () => {
        const user = userEvent.setup();
        const handleItemAdd = vi.fn();

        render(<Header onItemAdd={handleItemAdd}>To Do app</Header>);

        await user.click(screen.getByRole("button", { name: "Add todo item" }));

        const input = screen.getByRole("textbox", { name: "Todo item label" });
        expect(input).toHaveValue("");

        await user.type(input, "  Buy oat milk  ");
        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(handleItemAdd).toHaveBeenCalledTimes(1);
        expect(handleItemAdd).toHaveBeenCalledWith("Buy oat milk");
        expect(screen.getByRole("button", { name: "Add todo item" })).toBeInTheDocument();
        expect(screen.queryByRole("textbox", { name: "Todo item label" })).not.toBeInTheDocument();
    });

    it("does not submit blank input and stays in form mode", async () => {
        const user = userEvent.setup();
        const handleItemAdd = vi.fn();

        render(<Header onItemAdd={handleItemAdd}>To Do app</Header>);

        await user.click(screen.getByRole("button", { name: "Add todo item" }));
        await user.type(screen.getByRole("textbox", { name: "Todo item label" }), "   ");
        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(handleItemAdd).not.toHaveBeenCalled();
        expect(screen.getByRole("textbox", { name: "Todo item label" })).toBeInTheDocument();
    });

    it("closes Form on cancel button click and on Escape without calling onItemAdd", async () => {
        const user = userEvent.setup();
        const handleItemAdd = vi.fn();

        render(<Header onItemAdd={handleItemAdd}>To Do app</Header>);

        await user.click(screen.getByRole("button", { name: "Add todo item" }));
        await user.type(screen.getByRole("textbox", { name: "Todo item label" }), "Temporary");
        await user.click(screen.getByRole("button", { name: "Cancel" }));

        expect(handleItemAdd).not.toHaveBeenCalled();
        expect(screen.getByRole("button", { name: "Add todo item" })).toHaveFocus();

        await user.click(screen.getByRole("button", { name: "Add todo item" }));
        const input = screen.getByRole("textbox", { name: "Todo item label" });
        await user.type(input, "Escaped");
        await user.keyboard("{Escape}");

        expect(handleItemAdd).not.toHaveBeenCalled();
        expect(screen.getByRole("button", { name: "Add todo item" })).toHaveFocus();
    });
});
