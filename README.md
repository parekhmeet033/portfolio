# Meet Parekh · Data science & AI

[**Visit my portfolio**](https://parekhmeet033.github.io/portfolio/) · [Résumé](https://parekhmeet033.github.io/portfolio/assets/Meet-Parekh-Resume.pdf) · [LinkedIn](https://www.linkedin.com/in/meet-parekh-04817630b/)

I build machine learning tools for problems in language, agriculture, and research. Each case study walks through an example and the decisions behind the implementation.

[![Meet Parekh’s portfolio in daylight with the project carousel and lighting controls](preview.jpg)](https://parekhmeet033.github.io/portfolio/)

## Case studies

| Project | What you can explore |
| --- | --- |
| [ReviewLens](https://parekhmeet033.github.io/portfolio/#project/reviewlens) | How a sentiment classifier performed on 10,000 unseen movie reviews. |
| [Crop Price Prediction](https://parekhmeet033.github.io/portfolio/#project/crop-prices) | How I compared four models and avoided using price information that would only be available after trading. |
| [ContentNova](https://parekhmeet033.github.io/portfolio/#project/contentnova) | How writers can evaluate suggestions, keep a revision history, and schedule a post. |
| [ResearchPilot](https://parekhmeet033.github.io/portfolio/#project/researchpilot) | How I’m connecting answers to passages from research papers. In development. |

## Run locally

Open `index.html` directly, or use Node.js 20 or later and run `npm start` for a [local preview](http://127.0.0.1:4185/). The site uses HTML, CSS and JavaScript with local assets. It requires no build step or API keys.

- Edit the project cards and their case study templates in `index.html`. The grid and carousel share the same content. Keep each `data-slug` stable for shared links.
- The four cover images are in `assets/projects/`. The styles in `styles.css` control their framing and the daylight, sunset, and night palettes.
- `app.js` handles navigation, filters, and motion preferences. `assets/ambience.js` synthesizes ambient sound only after the visitor turns it on.

## Test

Run `npm ci` and `npm test` with Chrome installed. Set `CHROME_PATH` to the Chrome executable if it is outside the default Windows installation folder. The Playwright checks cover four viewport sizes, theme persistence, keyboard navigation, case study links, project filters and footer controls.

## Credits

DM Sans and Newsreader are bundled with their licenses in [assets/fonts](assets/fonts). Technology icons come from [Simple Icons](https://simpleicons.org/) under CC0. See the [artwork notes](artwork.md) for how the landscape and project covers were made.
