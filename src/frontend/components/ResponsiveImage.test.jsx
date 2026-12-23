import { act, cleanup, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ResponsiveImage from "./ResponsiveImage.jsx";

const image = { src: "/large.webp", srcset: "/small.webp 320w, /large.webp 375w", w: 375, h: 525 };

let scrollTo;

describe("ResponsiveImage", () => {
    beforeEach(() => {
        vi.stubGlobal(
            "IntersectionObserver",
            class {
                constructor(onChange) {
                    this.watchedElements = [];
                    scrollTo = (position) =>
                        act(() =>
                            onChange(
                                this.watchedElements.map((target) => ({ target, isIntersecting: position === "near" })),
                            ),
                        );
                }
                observe(element) {
                    this.watchedElements.push(element);
                }
                disconnect() {}
            },
        );
    });

    afterEach(() => {
        cleanup();
        vi.unstubAllGlobals();
    });

    it("has its addresses in the built page when it isn't lazy", () => {
        const builtHtml = renderToString(<ResponsiveImage image={image} sizes="200px" />);

        expect(builtHtml).toContain(`src="${image.src}"`);
        expect(builtHtml.toLowerCase()).toContain(`srcset="${image.srcset}"`);
    });

    it("loads a lazy image only once the visitor scrolls near it", () => {
        render(<ResponsiveImage image={image} sizes="200px" lazy />);
        expectNothingToLoad();

        scrollTo("far");
        expectNothingToLoad();

        scrollTo("near");
        expect(findImage().getAttribute("src")).toBe(image.src);
        expect(findImage().getAttribute("srcset")).toBe(image.srcset);
    });

    it("keeps space for a lazy image before it loads", () => {
        render(<ResponsiveImage image={image} sizes="200px" lazy />);

        expect(findImage().getAttribute("width")).toBe("375");
        expect(findImage().getAttribute("height")).toBe("525");
    });
});

function findImage() {
    return screen.getByRole("img");
}

function expectNothingToLoad() {
    expect(findImage().hasAttribute("src")).toBe(false);
    expect(findImage().hasAttribute("srcset")).toBe(false);
}
