import type { Meta, StoryObj } from "@storybook/react-vite";
import { action } from "storybook/actions";

import { Form } from "../Form";

const meta = {
    title: "Form/Form",
    component: Form,
    args: {
        onCancel: action("cancelled"),
        onSubmit: action("submitted"),
    },
} satisfies Meta<typeof Form>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        initialValue: "",
    },
};

export const WithInitialValue: Story = {
    args: {
        initialValue: "Buy groceries",
    },
};
