import { cp, rename, rm } from "node:fs/promises";
import path from "node:path";
import { SITE_PATH } from "./sitePath.js";

export default {
    appDirectory: "src",
    basename: SITE_PATH,
    buildDirectory: process.env.BUILD_DIRECTORY || "build",
    ssr: false,
    prerender: ({ getStaticPaths }) => [...getStaticPaths(), "/404"],
    buildEnd: arrangeFilesForGitHubPages,
};

async function arrangeFilesForGitHubPages({ reactRouterConfig }) {
    const publishedFolder = path.join(reactRouterConfig.buildDirectory, "client");
    if (SITE_PATH === "/") {
        await rm(path.join(publishedFolder, "__spa-fallback.html"));
    } else {
        await movePagesToTopFolder(publishedFolder);
    }
    await rename(path.join(publishedFolder, "404/index.html"), path.join(publishedFolder, "404.html"));
    await rm(path.join(publishedFolder, "404"), { recursive: true });
}

async function movePagesToTopFolder(publishedFolder) {
    const pagesFolder = path.join(publishedFolder, SITE_PATH);
    await cp(pagesFolder, publishedFolder, { recursive: true });
    await rm(pagesFolder, { recursive: true });
}
