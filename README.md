# Coffee Table — author website

A simple static site for `coffeetablepoetry.com`. No Node backend, database, or paid web hosting required.

## Preview locally

Open `index.html` in a browser, or in this folder run `python3 -m http.server 8000` and visit http://localhost:8000.

## Editing the poetry library

Each poem lives in its own directory under `poems/`. Edit its `poem.js` file to update the library. When adding a poem, include its script in both `poetry.html` and `poem.html` alongside the other poem scripts.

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

For Fallen Angels, paste the poem as plain text into `poems/fallen-angels/poem.txt` and leave a blank line between stanzas. Preview through your local web server to load the text file. Opening the HTML through `file://` shows inline poem text if present and keeps the publication link available.

Paste Fallen Angels’ behind-the-scenes text into `poems/fallen-angels/behind-the-scenes.txt`. Separate paragraphs with a blank line.

To add a poem, copy an existing poem directory, rename it, and edit its `poem.js`. Add a matching `<script src="poems/new-poem/poem.js" defer></script>` after the other poem scripts inside the `page-assets` template in both `poetry.html` and `poem.html`. Open `poetry.html` in a browser to preview.

Published poems open a reading page when a visitor chooses Read Poem. The page uses the same poem file and shows the original publication link when available.

The Featured header link opens the published poem named in `featured.js`. To feature a different poem, change `featuredPoemSlug` to its folder name.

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

The contact form posts to Web3Forms using a public access key, keeping the receiving email out of the page. JavaScript shows inline success/error feedback, prevents duplicate submissions, and preserves messages on failure. Without JavaScript, the form uses Web3Forms' hosted success page. Name, email and message are required; a hidden honeypot helps filter spam. Never put private email passwords or secret API keys in client-side HTML/JS.

## Notes

Fonts are served locally from `assets/fonts/`; page loads do not contact Google Fonts. Font licenses are included. Web3Forms is the only external runtime service, contacted when the contact form is submitted.
