# Releasing Parquet Lens

The distribution file is `parquet-lens.vsix`. The npm package is private. GitHub Actions builds an artifact for review and has read-only repository permissions. Publishing is manual.

## Prepare a version

1. Confirm that the repository links, author, license, and publisher in `package.json` are correct. The extension ID is `local-tools.parquet-lens`. Before a Marketplace release, confirm access to the `local-tools` publisher or choose a publisher you control. Changing the ID creates a separate extension for existing users.
2. Keep `1.0.0` for the first release. For subsequent releases, run `npm version patch --no-git-tag-version` (or use `minor` or `major`) to update both manifests. Add release notes to [CHANGELOG.md](../CHANGELOG.md).
3. Review [third-party notices](../THIRD_PARTY_NOTICES.txt) after any dependency changes. Check that the README preview and links are accessible from the repository's `main` branch before publishing.
4. Run `npm ci`, `npm test`, and `npm run package` from the repository root with Node.js 22 or newer. The packaging hook rebuilds the reader. The `files` list in `package.json` controls the VSIX contents.
5. Review the changes, commit the version and release notes, and merge into `main`. Leave `dist/` and the VSIX out of Git.

## Distribute a build

1. Tag the reviewed commit with `v` followed by the exact manifest version, for example `v1.0.0`, and push the tag. The [workflow](../.github/workflows/ci.yml) checks the version, runs the tests, packages the VSIX, and tests the extracted worker without installed dependencies.
2. Download the **parquet-lens** artifact from the successful tag run and extract `parquet-lens.vsix`. Install that file in a clean VS Code profile and run the [manual checks](../CONTRIBUTING.md#before-opening-a-pull-request).
3. Draft a [GitHub release](https://github.com/axie22/parquet-lens/releases/new) for the existing tag. Include the changelog entry and attach the tested VSIX itself. Publish when ready and verify the download.
4. For Marketplace distribution, sign in to [Manage Publishers](https://marketplace.visualstudio.com/manage) and upload the same VSIX under the matching publisher. Follow the [VS Code publishing guide](https://code.visualstudio.com/api/working-with-extensions/publishing-extension) for first-time setup. Verify the listing, install command, and preview after publication.
