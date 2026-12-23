const sitePath = process.env.SITE_PATH || "/";

export const SITE_PATH = sitePath.endsWith("/") ? sitePath : `${sitePath}/`;
