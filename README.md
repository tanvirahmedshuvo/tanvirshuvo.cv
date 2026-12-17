# tanvirshuvo.cv

Personal portfolio of Md Tanvir Ahmed Shuvo, motion designer and video editor.

Built with Next.js (App Router, static export), React and Motion.

## Work on it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
```

- `app/page.tsx`: the page, made of the sections in `app/components/`
- `app/data.ts`: links, services, experience, process steps and tools
- `app/globals.css`: all styles
- `public/`: portrait cutout and the ProofWP video with its poster

## Publishing

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and pushes `out/`
to the `live` branch. The Cloudflare Worker in `worker.js` serves tanvirshuvo.cv from that branch,
so changes appear within a few minutes (GitHub and Cloudflare each cache briefly).
