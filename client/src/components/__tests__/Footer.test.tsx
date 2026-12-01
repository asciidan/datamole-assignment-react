import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Footer } from "../Footer";

describe("Footer", () => {
    it("defaults both Todo and Done counters to 0 when props are omitted", () => {
        render(<Footer />);

        const footer = screen.getByRole("contentinfo");
        expect(footer).toHaveTextContent("Todo: 0");
        expect(footer).toHaveTextContent("Done: 0");
    });

    it("renders distinct todoItems and doneItems values", () => {
        render(<Footer todoItems={3} doneItems={7} />);

        const footer = screen.getByRole("contentinfo");
        expect(footer).toHaveTextContent("Todo: 3");
        expect(footer).toHaveTextContent("Done: 7");
    });

    it("defaults an omitted single counter to 0 while rendering the provided one", () => {
        render(<Footer doneItems={4} />);

        const footer = screen.getByRole("contentinfo");
        expect(footer).toHaveTextContent("Todo: 0");
        expect(footer).toHaveTextContent("Done: 4");
    });
});
