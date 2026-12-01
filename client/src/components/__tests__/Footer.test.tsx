import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Footer } from "../Footer";

describe("Footer", () => {
    it("defaults both Todo and Done counters to 0 when props are omitted", () => {
        render(<Footer />);

        expect(screen.getByText("Todo: 0")).toBeInTheDocument();
        expect(screen.getByText("Done: 0")).toBeInTheDocument();
    });

    it("renders distinct todoItems and doneItems values", () => {
        render(<Footer todoItems={3} doneItems={7} />);

        expect(screen.getByText("Todo: 3")).toBeInTheDocument();
        expect(screen.getByText("Done: 7")).toBeInTheDocument();
    });

    it("defaults an omitted single counter to 0 while rendering the provided one", () => {
        render(<Footer doneItems={4} />);

        expect(screen.getByText("Todo: 0")).toBeInTheDocument();
        expect(screen.getByText("Done: 4")).toBeInTheDocument();
    });
});
