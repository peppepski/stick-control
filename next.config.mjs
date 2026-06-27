/** @type {import('next').NextConfig} */

// When deploying to GitHub Pages the site is served from
// https://<user>.github.io/<repo>/, so assets need to be prefixed with the
// repo name. Locally (dev / non-Pages builds) we serve from the root.
const repo = "stick-control";
const isPages = process.env.GITHUB_PAGES === "true";

const nextConfig = {
  output: "export",
  images: { unoptimized: true },
  basePath: isPages ? `/${repo}` : "",
  assetPrefix: isPages ? `/${repo}/` : "",
  trailingSlash: true,
};

export default nextConfig;
