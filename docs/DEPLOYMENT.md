# Deploy to Cloudflare Pages

## GitHub

The workspace has a local Git repository on main. For a fresh copy without Git metadata, run `git init -b main`. Review `git status` and the intended publication files, then commit your source:

```sh
git add .
git diff --cached --stat
git commit -m "Build StrideX concept showroom"
```

Create an empty GitHub repository in the intended account. Copy its clone URL, run `git remote add origin YOUR_REPOSITORY_URL`, then `git push -u origin main`. Use your regular Git credential helper.

## Cloudflare Pages

1. In Workers & Pages choose Create application, continue to Pages and import an existing Git repository. Authorize access to the intended GitHub repository.
2. Select the repository. Use the project name stridex-pacenova if available. Choose main as the production branch, React with Vite as the preset, the repository root, `npm run build` as the build command and `dist` as the output. No service bindings or environment variables are initially required.
3. Deploy and inspect the build log. Open the assigned HTTPS hostname. Verify the certificate, images, navigation, viewer launch, fallback and both simulation modes on a phone and desktop.
4. Set the optional build variable VITE_SITE_URL to the verified HTTPS origin and rebuild. Check the canonical tag, social image URL and /sitemap.xml. Verify the response headers from public/_headers on the live origin.
5. For updates, edit the source, run the README checks and push a reviewed commit to main. Use branch preview deployments to inspect asset changes before merging.

The authoritative setup walkthrough is [Cloudflare Pages Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/).

## Exhibition QR code

After the production deployment has been verified, open the real HTTPS URL in Chrome, choose the browser's share menu and create a QR code for the page. Download it, scan it from a second device on mobile data and check the loaded hostname and showroom. Keep the exported QR with exhibition materials. A proposed hostname has no verified destination.

## Status

The prepared output is a local static build. No GitHub repository, Cloudflare account, domain or paid service was created or modified.
