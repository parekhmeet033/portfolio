# Meet Parekh · Data science & AI

[**Visit my portfolio**](https://meet-parekh-portfolio.pages.dev/) · [Résumé](https://meet-parekh-portfolio.pages.dev/assets/Meet-Parekh-Resume.pdf) · [LinkedIn](https://www.linkedin.com/in/meet-parekh-04817630b/)

I build machine learning tools for problems in language, agriculture, and research. Each case study walks through an example and the decisions behind the implementation.

[![Meet Parekh’s portfolio in daylight with the project carousel and lighting controls](preview.jpg)](https://meet-parekh-portfolio.pages.dev/)

## Case studies

| Project | What you can explore |
| --- | --- |
| [ReviewLens](https://meet-parekh-portfolio.pages.dev/#project/reviewlens) | How a sentiment classifier performed on 10,000 unseen movie reviews. |
| [Crop Price Prediction](https://meet-parekh-portfolio.pages.dev/#project/crop-prices) | How I compared four models and avoided using price information that would only be available after trading. |
| [ContentNova](https://meet-parekh-portfolio.pages.dev/#project/contentnova) | How writers can evaluate suggestions, keep a revision history, and schedule a post. |
| [ResearchPilot](https://meet-parekh-portfolio.pages.dev/#project/researchpilot) | How I’m connecting answers to passages from research papers. In development. |

## Run locally

Open `index.html` directly, or use Node.js 20 or later and run `npm start` for a [local preview](http://127.0.0.1:4185/). The site uses HTML, CSS and JavaScript with local assets. It requires no build step or API keys.

- Edit the project cards and their case study templates in `index.html`. The grid and carousel share the same content. Keep each `data-slug` stable for shared links.
- The four cover images are in `assets/projects/`. The styles in `styles.css` control their framing and the daylight, sunset, and night palettes.
- `app.js` handles navigation, filters, and motion preferences. `assets/ambience.js` synthesizes ambient sound only after the visitor turns it on.

## Test

Run `npm ci` and `npm test` with Chrome installed. Set `CHROME_PATH` to the Chrome executable if it is outside the default Windows installation folder. The Playwright checks cover four viewport sizes, theme persistence, keyboard navigation, case study links, project filters and footer controls.

## Publish an update to Cloudflare Pages

The production portfolio uses a Cloudflare Pages direct-upload project. A GitHub commit by itself does not update the live site.

1. Pull or download the intended revision and run the local preview and tests above.
2. Prepare a clean upload folder containing `index.html`, `styles.css`, `app.js`, the complete `assets/` directory (including fonts, project images and résumé), `robots.txt`, `sitemap.xml` and `preview.jpg`. Keep `index.html` at the folder root. Do not upload `.git`, `node_modules`, test artifacts, credentials or local development files.
3. In the existing `meet-parekh-portfolio` Cloudflare Pages project, create a production deployment using the complete static folder. Do not create a new project or change the existing public URL.
4. After deployment succeeds, open the production site and verify the home page, each project link, the résumé PDF, contact actions, image loading, mobile layout and theme controls. Record the Git commit and Cloudflare deployment date so the deployed version can be compared with the source.

If a deployment fails verification, retain the previous successful deployment while investigating. A README-only change does not require a website redeploy.

## Credits

DM Sans and Newsreader are bundled with their licenses in [assets/fonts](assets/fonts). Technology icons come from [Simple Icons](https://simpleicons.org/) under CC0. See the [artwork notes](artwork.md) for how the landscape and project covers were made.

## Manual accessibility checks

- Use only the keyboard to navigate the menu, filters, carousel, case studies, and contact links; check focus visibility and order.
- At 200% browser zoom and a narrow viewport, check that content remains readable and controls usable.
- Check reduced-motion and high-contrast settings, and review headings, links, and image descriptions with a screen reader.
