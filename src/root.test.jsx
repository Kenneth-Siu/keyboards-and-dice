import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRoutesStub, Link } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import Root from "./root.jsx";

describe("Root", () => {
    afterEach(() => {
        cleanup();
        vi.unstubAllGlobals();
    });

    it("scrolls to the top when a visitor follows a link to another page", async () => {
        const scrollTo = vi.fn();
        vi.stubGlobal("scrollTo", scrollTo);
        vi.spyOn(console, "error").mockImplementation(() => {});
        const Site = createRoutesStub([
            {
                path: "/",
                Component: Root,
                children: [
                    { index: true, Component: () => <Link to="/next">Next page</Link> },
                    { path: "next", Component: () => <h1>The next page</h1> },
                ],
            },
        ]);
        render(<Site />, { container: document });
        const link = await screen.findByText("Next page");
        scrollTo.mockClear();

        fireEvent.click(link);

        await screen.findByText("The next page");
        expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
    });
});
