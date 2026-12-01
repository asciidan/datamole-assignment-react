import type { Meta, StoryObj } from "@storybook/react-vite";
import { action } from "storybook/actions";

import { Footer } from "../Footer";
import { Header } from "../Header";
import { Layout } from "../Layout";
import { List } from "../List";
import { ListItem, type ListItemProps } from "../ListItem";

const meta = {
    title: "Layout",
    component: Layout,
    decorators: [
        (Story) => (
            <div
                style={{
                    boxSizing: "border-box",
                    display: "flex",
                    justifyContent: "center",
                    width: "100%",
                    padding: "1.5rem 1rem",
                    backgroundColor: "var(--olive-2)",
                }}
            >
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof Layout>;

export default meta;

type Story = StoryObj<typeof meta>;

const handleItemAdd = action("item added");

const itemHandlers: Pick<ListItemProps, "onItemLabelEdit" | "onItemDoneToggle" | "onItemDelete"> = {
    onItemLabelEdit: action("item edited"),
    onItemDoneToggle: action("item done toggled"),
    onItemDelete: action("item deleted"),
};

type SampleTodo = {
    id: string;
    label: string;
    isDone: boolean;
};

const sampleItems: SampleTodo[] = [
    { id: "todo-1", label: "Prepare sprint review notes", isDone: false },
    { id: "todo-2", label: "Verify OpenAPI contract with Bruno", isDone: false },
    { id: "todo-3", label: "Audit keyboard focus order across form controls", isDone: false },
    { id: "todo-4", label: "Pin Node.js 26 LTS in workspace configuration", isDone: true },
];

const longListItems: SampleTodo[] = Array.from({ length: 18 }, (_, index) => {
    const itemNumber = index + 1;
    const isDone = itemNumber > 12;
    return {
        id: `long-item-${itemNumber}`,
        label: isDone
            ? `Completed task #${itemNumber}: archived checklist item`
            : `Active task #${itemNumber}: follow up on engineering item`,
        isDone,
    };
});

export const EmptyList: Story = {
    parameters: {
        docs: {
            description: {
                story: "Demonstrates B2: Footer stays anchored to the bottom of Layout with zero counts when List is empty.",
            },
        },
    },
    args: {
        children: (
            <>
                <Header onItemAdd={handleItemAdd}>To Do app</Header>
                <List>{null}</List>
                <Footer />
            </>
        ),
    },
};

export const WithItems: Story = {
    args: {
        children: (
            <>
                <Header onItemAdd={handleItemAdd}>To Do app</Header>
                <List>
                    {sampleItems.map((item) => (
                        <ListItem key={item.id} {...itemHandlers} label={item.label} isDone={item.isDone} />
                    ))}
                </List>
                <Footer todoItems={3} doneItems={1} />
            </>
        ),
    },
};

export const LongList: Story = {
    parameters: {
        docs: {
            description: {
                story: "Demonstrates overflow behavior: List scrolls vertically while Header and Footer remain anchored.",
            },
        },
    },
    args: {
        children: (
            <>
                <Header onItemAdd={handleItemAdd}>To Do app</Header>
                <List>
                    {longListItems.map((item) => (
                        <ListItem key={item.id} {...itemHandlers} label={item.label} isDone={item.isDone} />
                    ))}
                </List>
                <Footer todoItems={12} doneItems={6} />
            </>
        ),
    },
};
