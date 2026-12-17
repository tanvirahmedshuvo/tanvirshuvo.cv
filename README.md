# tanvirshuvo.cv

Personal portfolio of Md Tanvir Ahmed Shuvo, motion designer and video editor.

A single static page (`index.html`) with no build step. Assets:

- `me-cut.webp`: portrait with the background removed
- `work/proofwp.mp4`, `work/proofwp.webp`: ProofWP product promo and its poster frame
- `CNAME`: custom domain for GitHub Pages
- `worker.js`: the Cloudflare Worker on tanvirshuvo.cv, which serves this repository's `main` branch

## Publishing

Push to `main`. The Worker reads files from `raw.githubusercontent.com`, so changes appear on
tanvirshuvo.cv within about five minutes (GitHub and Cloudflare each cache for a few minutes).
