/** One form for "/about", "/about/" and the home page "/". */
export const pageKey = (path: string) => `/${path.replace(/^\/+|\/+$/g, "")}`;
