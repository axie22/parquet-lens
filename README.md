# Parquet Lens

Browse a local Parquet file in a read-only VS Code editor. Data stays on disk and in memory on the extension host and in the editor. No Python environment, server, or external service is needed to view files.

## Open a file

Right-click a .parquet, .parq, or .pq file in Explorer and choose **Open with Parquet Lens**. The same command in the Command Palette opens a file picker. For an open file, use **Reopen Editor With…** and select **Parquet Lens**. This extension leaves existing editor defaults alone.

- Enter a page number and press Enter to jump. Row numbers start at 1.
- Filter searches cell values on the current page, including nested values. Clear the field to see all rows again.
- Click a cell to inspect or copy its full value. Lists of role/content messages open in a conversation view. Choose **JSON** to see all fields. Press Escape to dismiss the inspector.
- **Schema** reveals nested fields. The reload button rereads the file from disk.

## Limits

The viewer requests up to 100 rows per page. Large compressed row groups and large individual values can still require substantial memory. The reader runs in a worker thread. Use reload after changing a file. Encrypted files and virtual file systems are unsupported.

For display and copying, 64-bit integers are represented as decimal strings, binary values as hex strings, and dates as ISO strings. The inspector shows the decoded representation.

## Build and install

Use a current Node.js LTS release with npm and the VS Code CLI.

```sh
npm ci
npm test
npm run package
code --install-extension ./parquet-lens.vsix
```

The tests use checked-in synthetic Parquet fixtures. Regenerating them with test/fixtures.py is optional and requires PyArrow.
