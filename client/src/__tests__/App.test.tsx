import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createAppQueryClient } from "../api/queryClient";
import * as todoApi from "../api/todoApi";
import { App } from "../App";
import type { TodoItem } from "../domain/todo.types";

function renderApp() {
    const queryClient = createAppQueryClient();
    queryClient.setDefaultOptions({
        queries: { retry: false },
        mutations: { retry: false },
    });

    return render(
        <QueryClientProvider client={queryClient}>
            <App />
        </QueryClientProvider>
    );
}

describe("App", () => {
    beforeEach(() => {
        vi.restoreAllMocks();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("loads items (F2), sorts incomplete before done by createdAt desc (F7), and shows Footer counts (F8)", async () => {
        const items: TodoItem[] = [
            { id: 1, label: "Old done", isDone: true, createdAt: 3_000, finishedAt: 4_000 },
            { id: 2, label: "Older todo", isDone: false, createdAt: 1_000 },
            { id: 3, label: "Newer todo", isDone: false, createdAt: 2_000 },
        ];
        vi.spyOn(todoApi, "fetchTodos").mockResolvedValueOnce(items);

        renderApp();

        expect(screen.getByRole("status")).toHaveTextContent("Loading todo items...");

        const checkboxes = await screen.findAllByRole("checkbox");
        expect(checkboxes).toHaveLength(3);
        expect(checkboxes[0]).toHaveAccessibleName("Newer todo");
        expect(checkboxes[1]).toHaveAccessibleName("Older todo");
        expect(checkboxes[2]).toHaveAccessibleName("Old done");

        const footer = screen.getByRole("contentinfo");
        expect(footer).toHaveTextContent("Todo: 2");
        expect(footer).toHaveTextContent("Done: 1");
    });

    it("supports full CRUD lifecycle: add (F3), edit (F4), mark done (F5/S1), uncheck (F5), and delete (F6)", async () => {
        const user = userEvent.setup();
        let store: TodoItem[] = [{ id: 1, label: "Initial task", isDone: false, createdAt: 1_000 }];

        vi.spyOn(todoApi, "fetchTodos").mockImplementation(async () => [...store]);
        const createSpy = vi.spyOn(todoApi, "createTodo").mockImplementation(async ({ label }) => {
            const created: TodoItem = { id: 2, label, isDone: false, createdAt: 2_000 };
            store = [...store, created];
            return created;
        });
        const updateSpy = vi.spyOn(todoApi, "updateTodoLabel").mockImplementation(async ({ id, label }) => {
            store = store.map((item) => (item.id === id ? { ...item, label } : item));
            return store.find((item) => item.id === id) as TodoItem;
        });
        const markDoneSpy = vi.spyOn(todoApi, "markTodoDone").mockImplementation(async (id) => {
            store = store.map((item) => (item.id === id ? { ...item, isDone: true, finishedAt: 5_000 } : item));
            return store.find((item) => item.id === id) as TodoItem;
        });
        const markUndoneSpy = vi.spyOn(todoApi, "markTodoUndone").mockImplementation(async (id) => {
            store = store.map((item) => (item.id === id ? { ...item, isDone: false, finishedAt: null } : item));
            return store.find((item) => item.id === id) as TodoItem;
        });
        const deleteSpy = vi.spyOn(todoApi, "deleteTodo").mockImplementation(async (id) => {
            store = store.filter((item) => item.id !== id);
        });

        renderApp();

        await screen.findByRole("checkbox", { name: "Initial task" });
        const footer = screen.getByRole("contentinfo");
        expect(footer).toHaveTextContent("Todo: 1");
        expect(footer).toHaveTextContent("Done: 0");

        await user.click(screen.getByRole("button", { name: "Add todo item" }));
        await user.type(screen.getByRole("textbox", { name: "Todo item label" }), "Second task");
        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(createSpy).toHaveBeenCalledWith({ label: "Second task" });
        await screen.findByRole("checkbox", { name: "Second task" });
        expect(footer).toHaveTextContent("Todo: 2");

        await user.click(screen.getByRole("button", { name: "Edit Second task" }));
        const editInput = screen.getByRole("textbox", { name: "Todo item label" });
        await user.clear(editInput);
        await user.type(editInput, "Renamed task");
        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(updateSpy).toHaveBeenCalledWith({ id: 2, label: "Renamed task" });
        await screen.findByRole("checkbox", { name: "Renamed task" });

        await user.click(screen.getByRole("checkbox", { name: "Renamed task" }));
        expect(markDoneSpy).toHaveBeenCalledWith(2);
        await waitFor(() => {
            expect(footer).toHaveTextContent("Todo: 1");
            expect(footer).toHaveTextContent("Done: 1");
        });

        await user.click(screen.getByRole("checkbox", { name: "Renamed task" }));
        expect(markUndoneSpy).toHaveBeenCalledWith(2);
        await waitFor(() => {
            expect(footer).toHaveTextContent("Todo: 2");
            expect(footer).toHaveTextContent("Done: 0");
        });

        await user.click(screen.getByRole("button", { name: "Delete Renamed task" }));
        expect(deleteSpy).not.toHaveBeenCalled();
        await user.click(screen.getByRole("button", { name: "Cancel delete Renamed task" }));
        expect(deleteSpy).not.toHaveBeenCalled();
        expect(screen.getByRole("checkbox", { name: "Renamed task" })).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Delete Renamed task" }));
        await user.click(screen.getByRole("button", { name: "Confirm delete Renamed task" }));
        expect(deleteSpy).toHaveBeenCalledWith(2);
        await waitFor(() => {
            expect(screen.queryByRole("checkbox", { name: "Renamed task" })).not.toBeInTheDocument();
            expect(footer).toHaveTextContent("Todo: 1");
        });
    });

    it("renders empty state when server returns zero items", async () => {
        vi.spyOn(todoApi, "fetchTodos").mockResolvedValueOnce([]);

        renderApp();

        expect(await screen.findByText(/No todo items yet/i)).toBeInTheDocument();
        const footer = screen.getByRole("contentinfo");
        expect(footer).toHaveTextContent("Todo: 0");
        expect(footer).toHaveTextContent("Done: 0");
    });

    it("renders accessible error state and recovers on retry", async () => {
        const user = userEvent.setup();
        vi.spyOn(todoApi, "fetchTodos")
            .mockRejectedValueOnce(new Error("Server unreachable"))
            .mockResolvedValueOnce([{ id: 1, label: "Recovered task", isDone: false, createdAt: 1_000 }]);

        renderApp();

        const alert = await screen.findByRole("alert");
        expect(alert).toHaveTextContent("Server unreachable");

        await user.click(screen.getByRole("button", { name: "Retry" }));

        expect(await screen.findByRole("checkbox", { name: "Recovered task" })).toBeInTheDocument();
    });

    it("shows dismissible mutation error alert when a mutation fails", async () => {
        const user = userEvent.setup();
        vi.spyOn(todoApi, "fetchTodos").mockResolvedValueOnce([
            { id: 1, label: "Existing", isDone: false, createdAt: 1_000 },
        ]);
        vi.spyOn(todoApi, "deleteTodo").mockRejectedValueOnce(new Error("Failed to delete item"));

        renderApp();

        await screen.findByRole("checkbox", { name: "Existing" });
        await user.click(screen.getByRole("button", { name: "Delete Existing" }));
        await user.click(screen.getByRole("button", { name: "Confirm delete Existing" }));

        const alert = await screen.findByRole("alert");
        expect(alert).toHaveTextContent("Failed to delete item");

        await user.click(screen.getByRole("button", { name: "Dismiss error" }));
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
});
