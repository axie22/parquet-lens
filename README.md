# Parquet Lens

Open Apache Parquet files in a read-only VS Code table. Browse rows, expand nested fields, and read chat datasets as conversations without setting up Python, a database, or a server.

![Parquet Lens showing a table of sample records with a four-message conversation open beside row 3](docs/preview.png)

## Install

Use VS Code desktop 1.90 or later. Look for `parquet-lens.vsix` under **Assets** on [GitHub Releases](https://github.com/axie22/parquet-lens/releases). If a build isn't available yet, [build it from source](#build-from-source).

In the Extensions view, open the **…** menu, choose **Install from VSIX…**, and select the file. You can also run this from the download directory.

```sh
code --install-extension ./parquet-lens.vsix
```

## Open a file

Right-click a `.parquet`, `.parq`, or `.pq` file in Explorer and choose **Open with Parquet Lens**. Run the same command from the Command Palette to pick a file. If the file is already open, use **Reopen Editor With…** and choose **Parquet Lens**. Your default editor stays unchanged.

| To | How |
| --- | --- |
| Jump to a row range | Use the arrows or enter a page number and press Enter. Row numbers start at 1. |
| Find a value | Type in **Filter this page**. The search ignores case and includes nested values. The filter stays active as you change pages. |
| Inspect a cell | Click it or focus it and press Enter. **Copy** copies the full decoded value even when the table preview is shortened. Press Escape to close. |
| Read a conversation | Select a list of messages with string `role` and `content` fields. Switch to **JSON** to see additional fields. **Copy** always copies the complete message list as JSON. |
| Explore the schema | Choose **Schema** and expand nested fields to see names and types. |
| See file changes | Choose **Reload from disk** (↻). This also clears the filter. |

**Try it** with the [synthetic example](test/nested.parquet). On page 2, filter for `Message 102` and select the **messages** cell in row 103.

## Data handling and limits

- Parquet Lens reads files on the VS Code extension host and sends decoded pages to the editor. In a remote workspace the host can be remote. The extension has no telemetry and does not upload datasets to a service.
- Filtering only searches the current page. Pages contain up to 100 rows, fewer for wide tables. Large row groups and individual values can still use substantial memory.
- The inspector shows decoded values. It represents 64-bit integers as decimal strings, binary values as hexadecimal strings, and dates as ISO strings.
- Files must be accessible on disk. Encrypted Parquet, LZO compression, and virtual file systems are unsupported.

## Build from source

With Node.js 22 or newer and npm installed, run the following in a checkout.

```sh
npm ci
npm test
npm run package
```

Install the resulting `parquet-lens.vsix` using the steps above. See [Contributing](CONTRIBUTING.md) for development and [Releasing](docs/releasing.md) for distribution.

## Support and license

[Report a bug](https://github.com/axie22/parquet-lens/issues) with a synthetic example, or follow the [security reporting instructions](SECURITY.md) for sensitive issues. See the [changelog](CHANGELOG.md) for version history.

Parquet Lens is distributed under the [MIT License](LICENSE). The bundled reader includes software covered by [third-party notices](THIRD_PARTY_NOTICES.txt).
