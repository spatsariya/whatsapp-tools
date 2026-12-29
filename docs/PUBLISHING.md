# Publishing

This repository holds the public website and the official installers. The desktop source is private and must not be pushed here.

## Website

GitHub Pages publishes the root of `main` over HTTPS. The landing page reads the latest release from the GitHub API and updates its version and download links only when all four packages are uploaded. If GitHub is unavailable, the links written in `index.html` are used, so keep those and the fallback version in `site.js` current.

`#next` on the landing page describes features that ship after 1.0.16. `site.js` changes its label once a newer release is published.

## Releases

The private repository's release workflow tests, builds and mirrors the packages here. It needs a `PUBLIC_RELEASE_TOKEN` secret that can create releases in this repository. Publish only installers and checksum files.

Before announcing a release, check that it is not a draft, contains the Windows, macOS, AppImage and Debian packages with their checksums, and downloads without signing in.
