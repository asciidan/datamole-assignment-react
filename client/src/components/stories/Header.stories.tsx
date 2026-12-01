import type { Meta, StoryObj } from "@storybook/react-vite";
import { action } from "storybook/actions";

import { Header } from "../Header";

const meta = {
    title: "Header",
    component: Header,
    args: {
        onItemAdd: action("item added"),
    },
} satisfies Meta<typeof Header>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        children: "Headline title",
    },
};
