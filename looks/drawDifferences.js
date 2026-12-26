import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import browserTestsConfig from "../playwright.config.js";

const [beforeFolder, afterFolder, picturesFolder, ...files] = process.argv.slice(2);
if (files.length === 0) {
    throw new Error(
        "Usage: node looks/drawDifferences.js <looks before> <looks after> <folder for the pictures> <file>...",
    );
}

mkdirSync(picturesFolder, { recursive: true });
copyPrintedDocuments(files.filter((file) => file.endsWith(".pdf")));
await drawBeforeAndAfterPictures(files.filter((file) => file.endsWith(".png")));

function copyPrintedDocuments(pdfFiles) {
    for (const file of pdfFiles) {
        for (const [label, folder] of Object.entries({ before: beforeFolder, after: afterFolder })) {
            if (existsSync(path.join(folder, file))) {
                copyFileSync(
                    path.join(folder, file),
                    path.join(picturesFolder, `${path.basename(file, ".pdf")}-${label}.pdf`),
                );
            }
        }
    }
}

async function drawBeforeAndAfterPictures(pngFiles) {
    const browser = await chromium.launch(browserTestsConfig.use.launchOptions);
    const page = await browser.newPage();
    for (const file of pngFiles) {
        const picture = await page.evaluate(drawBeforeAndAfter, {
            before: readPngAddress(beforeFolder, file),
            after: readPngAddress(afterFolder, file),
        });
        writeFileSync(path.join(picturesFolder, file), picture, "base64");
    }
    await browser.close();
}

function readPngAddress(folder, file) {
    const pngFile = path.join(folder, file);
    return existsSync(pngFile) ? `data:image/png;base64,${readFileSync(pngFile, "base64")}` : undefined;
}

async function drawBeforeAndAfter({ before, after }) {
    const LABEL_HEIGHT_PX = 40;
    const LABEL_BASELINE_PX = 28;
    const LABEL_FONT = "24px sans-serif";
    const GAP_BETWEEN_SIDES_PX = 20;
    const MAX_ROWS_BETWEEN_CHANGES = 20;
    const MARK_WIDTH_PX = 4;
    const MARK_COLOR = "magenta";

    const [beforeImage, afterImage] = await Promise.all([loadImage(before), loadImage(after)]);
    const width = Math.max(beforeImage.width, afterImage.width);
    const height = Math.max(beforeImage.height, afterImage.height);
    const changedAreas = findChangedAreas(readPixels(beforeImage), readPixels(afterImage));

    const context = makeContext(width * 2 + GAP_BETWEEN_SIDES_PX, height + LABEL_HEIGHT_PX);
    context.fillStyle = "white";
    context.fillRect(0, 0, context.canvas.width, context.canvas.height);
    drawSide(beforeImage, before ? "Before" : "Before: not there", 0);
    drawSide(afterImage, after ? "After" : "After: not there", width + GAP_BETWEEN_SIDES_PX);
    return context.canvas.toDataURL("image/png").split(",")[1];

    async function loadImage(address) {
        const image = new Image();
        if (address) {
            image.src = address;
            await image.decode();
        }
        return image;
    }

    function makeContext(widthPx, heightPx) {
        const canvas = document.createElement("canvas");
        canvas.width = widthPx;
        canvas.height = heightPx;
        return canvas.getContext("2d", { willReadFrequently: true });
    }

    function readPixels(image) {
        const imageContext = makeContext(width, height);
        imageContext.drawImage(image, 0, 0);
        return new Uint32Array(imageContext.getImageData(0, 0, width, height).data.buffer);
    }

    function findChangedAreas(beforePixels, afterPixels) {
        const areas = [];
        for (let y = 0; y < height; y++) {
            const changedColumns = [];
            for (let x = 0; x < width; x++) {
                if (beforePixels[y * width + x] !== afterPixels[y * width + x]) {
                    changedColumns.push(x);
                }
            }
            if (changedColumns.length > 0) {
                addRowToAreas(areas, { y, left: changedColumns[0], right: changedColumns.at(-1) });
            }
        }
        return areas;
    }

    function addRowToAreas(areas, { y, left, right }) {
        const area = areas.at(-1);
        if (area && y - area.bottom <= MAX_ROWS_BETWEEN_CHANGES) {
            Object.assign(area, {
                bottom: y,
                left: Math.min(area.left, left),
                right: Math.max(area.right, right),
            });
        } else {
            areas.push({ top: y, bottom: y, left, right });
        }
    }

    function drawSide(image, label, leftPx) {
        context.fillStyle = "black";
        context.font = LABEL_FONT;
        context.fillText(label, leftPx + MARK_WIDTH_PX, LABEL_BASELINE_PX);
        context.drawImage(image, leftPx, LABEL_HEIGHT_PX);
        context.strokeStyle = MARK_COLOR;
        context.lineWidth = MARK_WIDTH_PX;
        for (const { top, bottom, left, right } of changedAreas) {
            context.strokeRect(
                leftPx + left - MARK_WIDTH_PX,
                LABEL_HEIGHT_PX + top - MARK_WIDTH_PX,
                right - left + 1 + 2 * MARK_WIDTH_PX,
                bottom - top + 1 + 2 * MARK_WIDTH_PX,
            );
        }
    }
}
