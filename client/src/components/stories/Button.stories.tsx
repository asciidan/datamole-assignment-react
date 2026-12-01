import type { CSSProperties } from "react";
import { CheckIcon, Cross1Icon, Pencil1Icon, PlusIcon, TrashIcon } from "@radix-ui/react-icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { action } from "storybook/actions";

import { Button, type ButtonVariant } from "../Button";

const variants: ButtonVariant[] = ["primary", "secondary", "ghost", "danger"];

const meta = {
    title: "Button",
    component: Button,
    args: {
        onClick: action("clicked"),
    },
    argTypes: {
        variant: {
            control: "select",
            options: variants,
        },
        size: {
            control: "select",
            options: ["sm", "md"],
        },
        shape: {
            control: "select",
            options: ["default", "round"],
        },
        disabled: {
            control: "boolean",
        },
    },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
    args: {
        variant: "primary",
        children: "Save item",
    },
};

export const Secondary: Story = {
    args: {
        variant: "secondary",
        children: "Retry",
    },
};

export const Ghost: Story = {
    args: {
        variant: "ghost",
        children: "Dismiss",
    },
};

export const Danger: Story = {
    args: {
        variant: "danger",
        children: "Delete",
    },
};

export const Small: Story = {
    args: {
        variant: "secondary",
        size: "sm",
        children: "Small action",
    },
};

export const RoundIcon: Story = {
    args: {
        variant: "primary",
        size: "md",
        shape: "round",
        "aria-label": "Add todo item",
        children: <PlusIcon aria-hidden="true" />,
    },
};

export const Disabled: Story = {
    args: {
        variant: "primary",
        disabled: true,
        children: "Disabled",
    },
};

const sectionHeadingStyle: CSSProperties = {
    margin: "0 0 0.5rem",
    fontSize: "0.75rem",
    fontWeight: 600,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    color: "var(--olive-11)",
};

const rowStyle: CSSProperties = {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.75rem",
};

function formatVariantLabel(variant: ButtonVariant): string {
    return `${variant.charAt(0).toUpperCase()}${variant.slice(1)}`;
}

export const AllVariants: Story = {
    render: (args) => (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <section>
                <h3 style={sectionHeadingStyle}>Variants (Medium)</h3>
                <div style={rowStyle}>
                    {variants.map((variant) => (
                        <Button key={`md-${variant}`} variant={variant} size="md" onClick={args.onClick}>
                            {formatVariantLabel(variant)}
                        </Button>
                    ))}
                </div>
            </section>

            <section>
                <h3 style={sectionHeadingStyle}>Variants (Small)</h3>
                <div style={rowStyle}>
                    {variants.map((variant) => (
                        <Button key={`sm-${variant}`} variant={variant} size="sm" onClick={args.onClick}>
                            {formatVariantLabel(variant)}
                        </Button>
                    ))}
                </div>
            </section>

            <section>
                <h3 style={sectionHeadingStyle}>Icon &amp; Round Buttons</h3>
                <div style={rowStyle}>
                    <Button variant="primary" size="md" shape="round" aria-label="Add todo item" onClick={args.onClick}>
                        <PlusIcon aria-hidden="true" />
                    </Button>
                    <Button
                        variant="primary"
                        size="sm"
                        shape="round"
                        aria-label="Add small item"
                        onClick={args.onClick}
                    >
                        <PlusIcon aria-hidden="true" />
                    </Button>
                    <Button variant="primary" size="sm" aria-label="Save" onClick={args.onClick}>
                        <CheckIcon aria-hidden="true" />
                    </Button>
                    <Button variant="secondary" size="sm" aria-label="Cancel" onClick={args.onClick}>
                        <Cross1Icon aria-hidden="true" />
                    </Button>
                    <Button variant="ghost" size="sm" aria-label="Edit item" onClick={args.onClick}>
                        <Pencil1Icon aria-hidden="true" />
                    </Button>
                    <Button variant="danger" size="sm" aria-label="Delete item" onClick={args.onClick}>
                        <TrashIcon aria-hidden="true" />
                    </Button>
                </div>
            </section>

            <section>
                <h3 style={sectionHeadingStyle}>Disabled States</h3>
                <div style={rowStyle}>
                    {variants.map((variant) => (
                        <Button key={`disabled-${variant}`} variant={variant} disabled onClick={args.onClick}>
                            {formatVariantLabel(variant)}
                        </Button>
                    ))}
                    <Button
                        variant="primary"
                        shape="round"
                        disabled
                        aria-label="Disabled add todo item"
                        onClick={args.onClick}
                    >
                        <PlusIcon aria-hidden="true" />
                    </Button>
                </div>
            </section>
        </div>
    ),
};
