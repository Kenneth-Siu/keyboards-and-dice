import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRoutesStub, Link } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Root from "./root.jsx";

describe("Root", () => {
    beforeEach(() => {
        vi.stubGlobal("scrollTo", vi.fn());
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
        cleanup();
        vi.unstubAllGlobals();
    });

    it("scrolls to the top when a visitor follows a link to another page", async () => {
        const children = [
            { index: true, Component: () => <Link to="/next">Next page</Link> },
            { path: "next", Component: () => <h1>The next page</h1> },
        ];
        renderSite(children, "/");
        const link = await screen.findByText("Next page");
        window.scrollTo.mockClear();

        fireEvent.click(link);

        await screen.findByText("The next page");
        expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
    });

    it.each(["/about", "/about/", "/about?from=menu"])(
        "tells search engines the same real address when a visitor opens %s",
        async (address) => {
            const children = [{ path: "about", Component: () => <h1>About</h1> }];

            renderSite(children, address);

            await screen.findByText("About");
            expect(document.querySelector("link[rel='canonical']").href).toBe(
                "https://www.keyboardsanddice.com/about/",
            );
        },
    );
});

function renderSite(children, address) {
    const Site = createRoutesStub([{ path: "/", Component: Root, children }]);
    render(<Site initialEntries={[address]} />, { container: document });
}
