import { once } from "node:events";
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";

const CONTENT_TYPES = {
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".ico": "image/vnd.microsoft.icon",
    ".jpg": "image/jpeg",
    ".js": "application/javascript; charset=utf-8",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".txt": "text/plain; charset=utf-8",
    ".webmanifest": "application/manifest+json; charset=utf-8",
    ".webp": "image/webp",
    ".xml": "application/xml",
};

export async function startGitHubPagesServer(publishedFolder) {
    const server = createServer((request, response) => answerLikeGitHubPages(publishedFolder, request, response));
    await once(server.listen(0, "127.0.0.1"), "listening");
    return {
        origin: `http://127.0.0.1:${server.address().port}`,
        stop() {
            server.close();
            server.closeAllConnections();
        },
    };
}

function answerLikeGitHubPages(publishedFolder, request, response) {
    const { pathname, search } = new URL(request.url, "http://localhost");
    const requestedPath = path.join(publishedFolder, decodeURIComponent(pathname));
    if (isFolder(requestedPath) && !pathname.endsWith("/")) {
        response.writeHead(301, { Location: `${pathname}/${search}` }).end();
        return;
    }
    const filePath = pathname.endsWith("/") ? path.join(requestedPath, "index.html") : requestedPath;
    if (isFile(filePath)) {
        sendFile(response, 200, filePath);
    } else {
        sendFile(response, 404, path.join(publishedFolder, "404.html"));
    }
}

function sendFile(response, status, filePath) {
    response.writeHead(status, { "Content-Type": CONTENT_TYPES[path.extname(filePath)] });
    createReadStream(filePath).pipe(response);
}

function isFolder(folderPath) {
    return statSync(folderPath, { throwIfNoEntry: false })?.isDirectory() ?? false;
}

function isFile(filePath) {
    return statSync(filePath, { throwIfNoEntry: false })?.isFile() ?? false;
}
