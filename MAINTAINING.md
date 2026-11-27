# Maintenance and release

1. Triage new issues and corrections. Verify the exact model ID against SRAM and the battery version against ALLTOO. Add fit findings only after the installation evidence is reviewed.
2. Update `data/compatibility.json` and its `revision` date. Leave `tests` empty for unverified removable-battery models. For each reviewed result, record `setup`, `outcome` (`fits` or `interference`), `date`, `note`, and the public `evidence` URL. Use `mixed-results` when both outcomes are represented.
3. Run `npm test`. Build with `AXS_REPO_URL` set to the repository URL and open `dist/index.html`. Test a model ID, a shared name, a no-result search, reset, and the layout on a narrow screen.
4. Merge the checked change into the default branch. Record the commit and data revision in the release notes. Update only the `alltoo-axs-fit-checker` section in the existing Shopify guide, preserving the rest of the article. Back up the body before publishing and open the public page to verify the revision, source links, and search.
5. If the storefront result is wrong, restore the previous Shopify section from the backup and verify the live page again. Keep issue and release records in GitHub.

Suggested cadence: review open issues once a week and check links when releasing a data revision. This repository does not need access to Shopify credentials. Publishing uses an authorized Shopify account and remains a separate, reviewed step.

维护时以 GitHub 的 JSON 为准。每次更新先审证据和跑测试，再把新版本同步到同一篇 Shopify 指南。遇到有冲突的实装报告，保留各自的车架、年款和安装条件。
