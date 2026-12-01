import type { Meta, StoryObj } from "@storybook/react-vite";
import { action } from "storybook/actions";

import { ListItem } from "../ListItem";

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
