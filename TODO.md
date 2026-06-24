# ai-social-automation - TODO

## Phase 0: Project initialization
- [x] Inspect existing repository state
- [ ] Create project folder structure (`src/`, `config/`, `services/`, `scheduler/`, `templates/`, `assets/`, `output/`)
- [ ] Add baseline Express app entry (`app.js`) and server startup scripts
- [ ] Add OpenAI config module (`config/openai.js`)

## Phase 1: Quote + Quote Image + (placeholder) Reel
- [ ] Implement `services/quoteService.js`
- [ ] Implement `services/imageService.js` using Puppeteer + `templates/quote.html`
- [ ] Implement `services/reelService.js` placeholder that creates a reel mp4 (or stub output)
- [ ] Implement `scheduler/dailyCron.js` to run the Phase 1 pipeline daily
- [ ] Add root `.env.example`
- [ ] Update `package.json` scripts + module type

## Quick run
- [ ] `npm run run:once` to generate one asset set
- [ ] `npm start` for scheduler

