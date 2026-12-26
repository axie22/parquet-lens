# Contributing to Parquet Lens

Use Node.js 22 or newer and npm. From the repository root, run `npm ci` and then `npm test`. This builds the reader and runs the Node.js tests against synthetic fixtures. Python is only needed to regenerate those files with `python3 test/fixtures.py` and PyArrow.

## Run locally

1. Run `npm run build`.
2. From the repository root, run `code --extensionDevelopmentPath="$PWD" .` to open an Extension Development Host.
3. In the new window, right-click `test/nested.parquet` and choose **Open with Parquet Lens**.

After changing the reader, rebuild it. Run **Developer: Reload Window** in the development host to pick up extension changes.

## Where to make changes

- `src/extension.js` registers the editor and command and manages one reader worker per panel.
- `src/reader.mjs` reads metadata and pages. esbuild bundles it and its dependencies into `dist/reader.cjs`.
- `media/index.html`, `media/style.css`, and `media/view.js` implement the webview. Render file content as text and keep the content security policy in place.
- `test/reader.test.js` exercises the bundled worker. Use small synthetic files for new cases.

## Before opening a pull request

Run `npm test` and `npm run package`. For changes to the editor, check the following in VS Code.

- Open `test/nested.parquet`. Page 1 has 100 rows. Page 2 has rows 101–103.
- Filter page 2 for `Message 102`. Inspect row 103, toggle **JSON**, copy the value, and close with Escape.
- Reload, open **Schema**, and expand **messages**.
- Open `test/empty.parquet` and check that all four columns remain visible.

Describe the behavior change and how you tested it. Update the changelog for user-visible changes. If you change runtime dependencies, check `npm ls --omit=dev --all` and review embedded source notices as well as package licenses against [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt).
