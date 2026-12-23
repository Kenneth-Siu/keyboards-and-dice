import { rename, rm } from "node:fs/promises";
import path from "node:path";

export default {
    appDirectory: "src",
    buildDirectory: process.env.BUILD_DIRECTORY || "build",
    ssr: false,
    prerender: ({ getStaticPaths }) => [...getStaticPaths(), "/404"],
    buildEnd: arrangeFilesForGitHubPages,
};

async function arrangeFilesForGitHubPages({ reactRouterConfig }) {
    const publishedFolder = path.join(reactRouterConfig.buildDirectory, "client");
    await rm(path.join(publishedFolder, "__spa-fallback.html"));
    await rename(path.join(publishedFolder, "404/index.html"), path.join(publishedFolder, "404.html"));
    await rm(path.join(publishedFolder, "404"), { recursive: true });
}
