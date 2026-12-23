# NimraDev Landing Page & Hub

Official landing page and hub portal for **nimradev.site**, featuring:
- [PDFora](https://pdfora.nimradev.site) - Complete online PDF workspace
- [NimLearn](https://nimlearn.nimradev.site) - Interactive learning platform & technical knowledge
- Google AdSense `ads.txt` support

## Publishing checks

Run `npm run check` with Node 20 or newer before publishing. It compares the sitemap and content pages, checks destinations and section links, and catches publisher ID drift. Run `npm run check:live` after deployment to verify public pages, assets, exact guide redirects and the 404 response. No install is required.

When editing a guide, rerun its example with the published values and a boundary case. Update the visible date and sitemap only for meaningful changes. Map retired URLs to equivalent live guides when available. Check the portfolio tool with the three-issue sample, a valid export, and a file larger than 5 MiB.

Use Search Console's Performance report for the exact HTTPS root property. Compare equal periods by query and landing page, separating subdomains from the portfolio. Check older links in the Page indexing report. Record real reader feedback and use it to revise examples. A passing technical check cannot establish demand or predict a review decision.

Run `npm run seo` after a title, description, heading or last-modified change to refresh static social and structured metadata. Keep links to the home page on `/`. Use the real publication dates when adding new articles to `scripts/search-metadata.mjs`. Preview images in `previews/` reflect the working tools and are only referenced in metadata.
