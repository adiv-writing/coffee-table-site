# Coffee Table — author website

A simple static site for `coffeetablepoetry.com`. No Node backend, database, or paid web hosting required.

## Preview locally

Run the [website tests](tests/README.md) with `node tests/helpers/run.mjs`.

Open `index.html` in a browser, or in this folder run `python3 -m http.server 8000` and visit http://localhost:8000.

## Editing the poetry library

Each poem lives in its own directory under `poems/`. Edit its `poem.js` and text files as before. From the repository root, run **`node _build/build.mjs`** after editing a poem, changing the featured selection or editing a template. Use Node.js 20 or newer. No packages or server are required.

The generator updates the homepage Featured link, library, published reading pages and sitemap. Commit those outputs with their sources for GitHub Pages. Edit the HTML templates under `_build/` instead of editing generated pages directly. The homepage remains hand-authored apart from its Featured link.

| Field | What to enter |
| --- | --- |
| `title` | The poem title |
| `publicationDate` | `"2027-02"` for a month or `"2027-02-14"` when the day is known |
| `magazine` | The publication name, with its preferred capitalization |
| `status` | `"Published"` or `"Upcoming"` |
| `publicationUrl` | The original publication link shown on the poem’s reading page |
| `tags` | A list such as `["Romance", "Nature"]` |
| `authorNote` | A quoted note, or `""` to hide it |
| `textFile` | Optional plain-text file in the poem’s folder, such as `"poem.txt"` |
| `poem` | One quoted string per line, with `""` between stanzas |
| `overview` | One quoted string per paragraph |
| `overviewFile` | Optional plain-text file for Inside the Ink, such as `"behind-the-scenes.txt"` |
| `images` | A list of image entries with `src`, `alt`, and an optional `caption` |
| `artwork` | Optional reading-page illustration with `src` and `alt` |

Leave optional lists as `[]` until you have content for them. For behind-the-scenes photos, put them in the poem’s `images/` folder and number them in display order, such as `1.jpg`, `2.jpg`, and `3.jpg`. An entry can look like `{ src: "images/1.jpg", alt: "A handwritten draft in a notebook", caption: "First draft" }`. Image paths are relative to the poem’s folder, and the gallery sorts numbered filenames numerically.

For Fallen Angels, paste the poem as plain text into `poems/fallen-angels/poem.txt` and leave a blank line between stanzas. Rebuild to include the text in the HTML.

Paste Fallen Angels’ behind-the-scenes text into `poems/fallen-angels/behind-the-scenes.txt`. Separate paragraphs with a blank line.

To add a poem, copy a poem directory and give it a lowercase, hyphenated name. Edit its metadata and replace any copied content. Rebuild and open poetry.html to preview. Upcoming entries appear only in the library. Source files in this public repository remain publicly accessible.

Fallen Angels keeps its existing poem.html?poem=fallen-angels link. Other published poems get poem-SLUG.html files. Changing a published poem back to Upcoming removes its generated reading page on the next build. Select a published folder name in featured.js before rebuilding.

## Before publishing

1. Edit the text in `index.html` to your liking.
2. The contact form uses Web3Forms. Its public access key is configured in `index.html`; receiving email settings are managed in Web3Forms.
3. Keep poems under journal consideration off the site unless you have checked their prior-publication policies.

## Publish to GitHub Pages

1. Make a **public** GitHub repository named `coffeetable-site` (GitHub Pages on a free plan requires a public repository).
2. Upload `index.html`, `styles.css`, `script.js`, `phrases.js`, and the complete `assets` folder to its **root**, or `git init`, commit, and push them. Keep the README if you like.
3. Under repository **Settings → Pages**, choose **Deploy from a branch**, branch **main**, folder **/(root)**, and save.
4. Test the GitHub Pages URL shown in Settings → Pages before changing your domain's DNS.
5. In **Settings → Pages → Custom domain**, enter `coffeetablepoetry.com` and save. Follow GitHub's domain verification instructions if asked.
6. At Porkbun → Domain Management → Details → DNS, set these four A records for the apex (@ / blank host, per Porkbun UI):

   - 185.199.108.153
   - 185.199.109.153
   - 185.199.110.153
   - 185.199.111.153

   Delete *conflicting* A/AAAA records for the apex that point elsewhere; **do not** delete unrelated MX/TXT records (especially email or verification records).
7. Optional but recommended: add a CNAME record `www` → `YOUR_GITHUB_USERNAME.github.io` (replace the username). Do not put `https://` in the CNAME value. If GitHub asks for another configuration, follow its current docs.
8. After DNS and certificate issuance, enable **Enforce HTTPS** under Settings → Pages. DNS propagation / certificate provisioning can take time.

Official docs: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

## Contact

The contact form posts to Web3Forms using a public access key. A separate mailto link displays the public contact address below the form. JavaScript shows inline success/error feedback, prevents duplicate submissions, and preserves messages on failure. Without JavaScript, the form uses Web3Forms' hosted success page. Name, email and message are required. A hidden honeypot helps filter spam. Never put private email passwords or secret API keys in client-side HTML/JS.

## Notes

Fonts are served locally from `assets/fonts/`. Font licenses are included. Newsletter signups go to Kit (form 10349678) and contact messages go to Web3Forms when the respective form is submitted. Set the Kit incentive email confirmation destination to https://coffeetablepoetry.com/?subscription=confirmed#subscribe. The pending message appears inline.
