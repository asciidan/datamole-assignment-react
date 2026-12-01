import type { Meta, StoryObj } from "@storybook/react-vite";
import { action } from "storybook/actions";

import { Input } from "../Input";

const meta = {
    title: "Form/Input",
    component: Input,
    args: {
        onValueChange: action("value changed"),
    },
} satisfies Meta<typeof Input>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        value: "",
    },
};

export const WithValue: Story = {
    args: {
        value: "Lorem ipsum",
    },
};
