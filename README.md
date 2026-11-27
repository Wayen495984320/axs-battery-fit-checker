# SRAM AXS Battery Fit Checker

Find the original battery interface and read installation evidence for the ALLTOO Gen 2 400 mAh USB-C replacement battery by SRAM component model ID.

[Use the checker on ALLTOO's compatibility guide](https://alltoo.cc/blogs/news/sram-axs-battery-compatibility-eagle-reverb-road-rival-force-red-udh#alltoo-axs-fit-checker)

The first release contains manufacturer-documented interfaces for four models. The three removable-battery models have no published Gen 2 fit test yet. The GX Eagle AXS handlebar controller uses a CR2032 coin cell, a different battery interface.

## Build and test

Use Node.js 22 or later. No dependencies or API keys are required.

    npm test
    npm run build

Open `dist/index.html` locally. The build also produces `dist/shopify-snippet.html`, a self-contained section with readable HTML and a client-side filter. Set `AXS_REPO_URL` to the public GitHub repository URL to enable links to source and issue reporting.

## Data and contributions

`data/compatibility.json` is the source of truth. Each record links to SRAM's documentation for the exact model. An observed fit applies to the documented bike and installation only. See [CONTRIBUTING.md](CONTRIBUTING.md) for the evidence standard and [MAINTAINING.md](MAINTAINING.md) for the release checklist.

This tool is maintained by ALLTOO for its aftermarket battery. SRAM is the component manufacturer. Source code and project-authored dataset entries are available under the [MIT License](LICENSE). Linked materials remain with their respective owners.
