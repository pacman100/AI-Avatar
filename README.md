# Ask Sourab

Run `python3 -m http.server 8742 --bind 127.0.0.1` from this directory and open http://127.0.0.1:8742/ in a browser with WebGPU enabled. Refresh after edits. No build or Git operation is needed.

Pick a suggestion and press Send, or click the model name to preload. The first load fetches WebLLM and Qwen3.5 2B model assets from Hugging Face. The model requires about 2.2 GB of GPU memory; browser caching depends on available storage. Use HTTPS when hosting remotely.

The worker loads Qwen3.5 2B using WebLLM's q4f16 model. Non-career inference includes all seven profile files in PROFILE_FILES order; career inference uses the compact career timeline. Up to two prior exchanges and the current question are retained. The model is configured for a 131,072-token context and up to 1,024 generated tokens. Browser capacity depends on hardware. No chat backend is required. Update the Markdown files to refresh the profile, then reload the page.

Check a hobby question against files/about.md, ask a follow-up, stop a response, and use New chat to clear the conversation.

## Modules

- `constants.js` holds model settings, prompts, profile sources, limits, questions, status text and worker message names.
- `index.js` connects the DOM adapter in `view.js` to the conversation controller in `chat.js`.
- `worker.js` handles messages and runs `model.js` off the main thread. `context.js` loads the profile in the configured order.

Run `node --test tests/*.mjs` with Node 22.18+ to exercise chat behavior without a GPU or network connection.

## Updating the profile

The avatar reads the Markdown files in `PROFILE_FILES` on model startup. The June 2026 résumé is supplemented by Sourab's December 2026 LinkedIn export and a curated public profile snapshot in `files/linkedin.md`. To refresh LinkedIn details, edit that file and its review date, reconcile changes with the bio and career timeline, then reload the page. All files served to visitors are public.

Qwen writes career overviews from the compact verified career timeline, without the general scope refusal or unrelated profile sections. Career responses use low-temperature generation and a shorter token limit; replies stream directly from WebLLM. Career photos and the timeline appear after generation.


## Reply images

Add approved public JPEGs to `media/` and register their filename stem, caption, description and topic pattern in `media.js`. Specific questions take priority over secondary mentions in an answer. The career timeline matches each entry independently. The viewer only opens local assets. Exclude private information from images before adding them.

## Portfolio integration

The sibling Hugo site links to `/AI-Avatar/`. Its preview script copies only the browser app, profile and media into a temporary build. From the site, `?topic=peft` and other keys from `SITE_TOPICS` fill a draft. No question is sent automatically. The embedded layout accepts theme and suggested topic messages only from its same-origin parent. The standalone page remains usable without the portfolio.
