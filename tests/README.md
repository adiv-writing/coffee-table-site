# Website tests

Run from the repository root with Node.js 20+ and Edge or Chrome installed.

    node tests/helpers/run.mjs

Set BROWSER_BIN to the browser executable if automatic detection fails.

This workspace also has a portable Node runtime in the ignored tools folder.
The complete command has been verified using it.

    .\.local-tools\node-v22.16.0-win-x64\node.exe tests/helpers/run.mjs

The runner starts a temporary HTTP server on localhost and stops it afterward.
Each test has an isolated URL namespace, so its request failures do not affect
other tests. Tests disable analytics and never edit the real catalog.

## Test files

Each *.test.mjs file in tests/ is an executable test. Open one to see its
failure setup, filter selections, expected poem order, navigation clicks,
return to the library, reset and zero-result checks.

Every file exports a name, viewport width, setup function and named steps.
It can also specify a start page and network rules. Each network rule matches
a resource path and specifies how many requests should receive HTTP 503.
The runner verifies that each rule actually caused a failure and a later retry.
Each step runs after the destination page has loaded. The setup function runs
before the application loader on every visit. Step functions receive api,
which provides reusable browser operations and assertions.

For example, a step can contain:

    api.select('#theme', 'Romance');
    api.expectLibrary();
    api.go('#poem-read-more');

To add a test, copy an existing *.test.mjs file, choose a unique name and edit
the setup and steps. The runner discovers it automatically. Steps can use
api.q(selector) and api.assert(condition, message) for additional assertions.

## Helpers

- helpers/config.mjs discovers and validates test files.
- helpers/fixtures.mjs builds an isolated sample catalog and checks generated HTML,
  escaping, sitemap entries, repeated builds and unpublishing.
- helpers/journey.js executes the active test step and supplies browser helpers.
- helpers/run.mjs launches the browser and verifies every test completed.
- helpers/server.mjs serves the temporary site and injects HTTP resource failures.

## Coverage

There are 30 tests: 28 desktop and mobile recovery journeys, plus two desktop
toolbar checks for count stability at wide and compact widths.

| Scenario | Checks |
| --- | --- |
| Normal library journey | Filter to three publications, navigate 1 → 2 → 3 → 2 → 1, restore filters, reset, zero results |
| Automatic resource recovery | Fail first requests for dynamically loaded scripts and stylesheets throughout that journey |
| Loader recovery | Fail the initial loader request throughout that journey |
| Library manual Retry | Fail the library entry script four times, then click Retry |
| Homepage and Featured | Image and handwriting render, Featured opens Fallen Angels, return to library |
| Homepage image recovery | Fail the image request, verify it eventually renders |
| Homepage handwriting recovery | Fail the phrases and glyph-data scripts, verify valid rendered handwriting paths |
| Homepage font recovery | Fail a font request, verify real fonts load |
| Homepage image manual Retry | Fail the image four times, click Retry, verify image and handwriting |
| Homepage loader recovery | Fail the homepage loader, then follow Featured |
| Library font recovery | Fail the font request and verify the library typography |
| Reading assets recovery | Fail the stylesheet, entry script and font, verify poem and return navigation |
| Reading manual Retry | Fail the reading entry script four times, then click Retry |
| Inside the Ink photo recovery | Fail the photo twice, verify visible poem text while photo spinner runs, then the recovered photo |

Manual Retry means clicking the button below “Still loading…” after ten seconds.
Automatic retries continue independently. This button is tested on the homepage,
library and reading page.

The sample catalog includes three matching publications, an excluded publication,
an upcoming entry and an unavailable draft photograph. A separate image is served
for the photo recovery tests.

Tests use HTTP and Chromium virtual time. They do not cover an unavailable HTML
document, actual network throttling, real phone browsers, or pixel-level visual
matching. Handwriting checks verify generated paths, size, and completed animation.
Successful runs remove their temporary folders. Failed runs leave the ignored
.preview-tests-* folder and reports.json for inspection.
