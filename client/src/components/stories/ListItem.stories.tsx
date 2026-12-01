import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { action } from "storybook/actions";

import { ListItem, type ListItemProps } from "../ListItem";

const meta = {
    title: "List Item",
    component: ListItem,
    args: {
        onItemDelete: action("removed"),
        onItemLabelEdit: action("edited"),
        onItemDoneToggle: action("done toggled"),
    },
} satisfies Meta<typeof ListItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ToDo: Story = {
    args: {
        label: "Lorem ipsum dolor",
        isDone: false,
    },
};

export const Done: Story = {
    args: {
        ...ToDo.args,
        isDone: true,
    },
};

type InteractiveRowState = {
    id: string;
    label: string;
    isDone: boolean;
};

type HoverActionsShowcaseProps = Pick<ListItemProps, "onItemLabelEdit" | "onItemDoneToggle" | "onItemDelete">;

function HoverActionsShowcase(props: HoverActionsShowcaseProps) {
    const { onItemLabelEdit, onItemDoneToggle, onItemDelete } = props;
    const [rows, setRows] = useState<InteractiveRowState[]>([
        { id: "active-row", label: "Review pull request and verify accessibility", isDone: false },
        { id: "done-row", label: "Completed task with hover and focus actions", isDone: true },
    ]);

    const handleEdit = (id: string, nextLabel: string) => {
        onItemLabelEdit(nextLabel);
        setRows((current) => current.map((row) => (row.id === id ? { ...row, label: nextLabel } : row)));
    };

    const handleToggle = (id: string, nextDone: boolean) => {
        onItemDoneToggle(nextDone);
        setRows((current) => current.map((row) => (row.id === id ? { ...row, isDone: nextDone } : row)));
    };

    return (
        <div
            style={{
                maxWidth: "35rem",
                padding: "1rem",
                backgroundColor: "#ffffff",
                border: "1px solid var(--olive-6)",
                borderRadius: "0.5rem",
            }}
        >
            <p
                style={{
                    margin: "0 0 0.75rem",
                    fontSize: "0.8125rem",
                    lineHeight: 1.4,
                    color: "var(--olive-11)",
                }}
            >
                UI3 behavior: Edit and Delete actions stay hidden at rest. Hover over a row or press Tab to focus inside
                it to reveal the right-aligned actions.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                {rows.map((row) => (
                    <ListItem
                        key={row.id}
                        label={row.label}
                        isDone={row.isDone}
                        onItemLabelEdit={(nextLabel) => handleEdit(row.id, nextLabel)}
                        onItemDoneToggle={(nextDone) => handleToggle(row.id, nextDone)}
                        onItemDelete={onItemDelete}
                    />
                ))}
            </div>
        </div>
    );
}

export const HoverActions: Story = {
    parameters: {
        docs: {
            description: {
                story: "Demonstrates UI2 and UI3: action buttons are aligned to the right, hidden at rest, and revealed on :hover or :focus-within for pointer and keyboard parity.",
            },
        },
    },
    args: {
        label: "Hover or focus to reveal actions",
        isDone: false,
    },
    render: (args) => (
        <HoverActionsShowcase
            onItemLabelEdit={args.onItemLabelEdit}
            onItemDoneToggle={args.onItemDoneToggle}
            onItemDelete={args.onItemDelete}
        />
    ),
};
