import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ListItem } from "../ListItem";

describe("ListItem", () => {
    it("connects checkbox and label and toggles done state", async () => {
        const user = userEvent.setup();
        const handleDoneToggle = vi.fn();

        render(
            <ListItem
                label="Walk the dog"
                isDone={false}
                onItemLabelEdit={vi.fn()}
                onItemDoneToggle={handleDoneToggle}
                onItemDelete={vi.fn()}
            />
        );

        const checkbox = screen.getByRole("checkbox", { name: "Walk the dog" });
        expect(checkbox).not.toBeChecked();

        await user.click(screen.getByText("Walk the dog"));
        expect(handleDoneToggle).toHaveBeenCalledTimes(1);
        expect(handleDoneToggle).toHaveBeenCalledWith(true);
    });

    it("passes false when unchecking a completed item and applies done styling", async () => {
        const user = userEvent.setup();
        const handleDoneToggle = vi.fn();

        render(
            <ListItem
                label="Submit report"
                isDone={true}
                onItemLabelEdit={vi.fn()}
                onItemDoneToggle={handleDoneToggle}
                onItemDelete={vi.fn()}
            />
        );

        const checkbox = screen.getByRole("checkbox", { name: "Submit report" });
        expect(checkbox).toBeChecked();
        expect(screen.getByText("Submit report").className).toContain("labelDone");

        await user.click(checkbox);
        expect(handleDoneToggle).toHaveBeenCalledTimes(1);
        expect(handleDoneToggle).toHaveBeenCalledWith(false);
    });

    it("opens inline Form on edit click, submits trimmed label, and closes Form", async () => {
        const user = userEvent.setup();
        const handleLabelEdit = vi.fn();
        const handleDelete = vi.fn();

        render(
            <ListItem
                label="Buy milk"
                isDone={false}
                onItemLabelEdit={handleLabelEdit}
                onItemDoneToggle={vi.fn()}
                onItemDelete={handleDelete}
            />
        );

        await user.click(screen.getByRole("button", { name: "Edit Buy milk" }));
        expect(handleDelete).not.toHaveBeenCalled();

        const input = screen.getByRole("textbox", { name: "Todo item label" });
        expect(input).toHaveValue("Buy milk");

        await user.clear(input);
        await user.type(input, "  Buy oat milk  ");
        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(handleLabelEdit).toHaveBeenCalledTimes(1);
        expect(handleLabelEdit).toHaveBeenCalledWith("Buy oat milk");
        expect(screen.queryByRole("textbox", { name: "Todo item label" })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Edit Buy milk" })).toHaveFocus();
    });

    it("cancels inline edit without calling onItemLabelEdit", async () => {
        const user = userEvent.setup();
        const handleLabelEdit = vi.fn();

        render(
            <ListItem
                label="Read docs"
                isDone={false}
                onItemLabelEdit={handleLabelEdit}
                onItemDoneToggle={vi.fn()}
                onItemDelete={vi.fn()}
            />
        );

        await user.click(screen.getByRole("button", { name: "Edit Read docs" }));
        const input = screen.getByRole("textbox", { name: "Todo item label" });
        await user.clear(input);
        await user.type(input, "Changed");
        await user.keyboard("{Escape}");

        expect(handleLabelEdit).not.toHaveBeenCalled();
        expect(screen.queryByRole("textbox", { name: "Todo item label" })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Edit Read docs" })).toHaveFocus();
    });

    it("opens inline delete confirmation, cancels via button or Escape, and restores focus", async () => {
        const user = userEvent.setup();
        const handleLabelEdit = vi.fn();
        const handleDelete = vi.fn();

        render(
            <ListItem
                label="Clean desk"
                isDone={false}
                onItemLabelEdit={handleLabelEdit}
                onItemDoneToggle={vi.fn()}
                onItemDelete={handleDelete}
            />
        );

        await user.click(screen.getByRole("button", { name: "Delete Clean desk" }));

        expect(handleDelete).not.toHaveBeenCalled();
        expect(screen.getByText('Delete "Clean desk"?')).toBeInTheDocument();

        const cancelButton = screen.getByRole("button", { name: "Cancel delete Clean desk" });
        expect(cancelButton).toHaveFocus();

        await user.click(cancelButton);
        expect(handleDelete).not.toHaveBeenCalled();
        expect(screen.queryByText('Delete "Clean desk"?')).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Delete Clean desk" })).toHaveFocus();

        await user.click(screen.getByRole("button", { name: "Delete Clean desk" }));
        expect(screen.getByRole("button", { name: "Cancel delete Clean desk" })).toHaveFocus();
        await user.keyboard("{Escape}");

        expect(handleDelete).not.toHaveBeenCalled();
        expect(screen.queryByText('Delete "Clean desk"?')).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Delete Clean desk" })).toHaveFocus();
        expect(handleLabelEdit).not.toHaveBeenCalled();
    });

    it("calls onItemDelete on confirm click without flashing back to the item row", async () => {
        const user = userEvent.setup();
        const handleLabelEdit = vi.fn();
        const handleDelete = vi.fn();

        render(
            <ListItem
                label="Clean desk"
                isDone={false}
                onItemLabelEdit={handleLabelEdit}
                onItemDoneToggle={vi.fn()}
                onItemDelete={handleDelete}
            />
        );

        await user.click(screen.getByRole("button", { name: "Delete Clean desk" }));
        expect(handleDelete).not.toHaveBeenCalled();

        await user.click(screen.getByRole("button", { name: "Confirm delete Clean desk" }));
        expect(handleDelete).toHaveBeenCalledTimes(1);
        expect(screen.queryByRole("checkbox", { name: "Clean desk" })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Confirm delete Clean desk" })).toBeDisabled();
        expect(handleLabelEdit).not.toHaveBeenCalled();
    });

    it("calls onItemDelete when confirming inline delete via keyboard Tab then Enter", async () => {
        const user = userEvent.setup();
        const handleDelete = vi.fn();

        render(
            <ListItem
                label="Clean desk"
                isDone={false}
                onItemLabelEdit={vi.fn()}
                onItemDoneToggle={vi.fn()}
                onItemDelete={handleDelete}
            />
        );

        await user.click(screen.getByRole("button", { name: "Delete Clean desk" }));
        expect(screen.getByRole("button", { name: "Cancel delete Clean desk" })).toHaveFocus();
        await user.tab();
        expect(screen.getByRole("button", { name: "Confirm delete Clean desk" })).toHaveFocus();
        await user.keyboard("{Enter}");

        expect(handleDelete).toHaveBeenCalledTimes(1);
    });
});
