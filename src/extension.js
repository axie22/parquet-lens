const vscode = require('vscode')
const { Worker } = require('node:worker_threads')
const { randomBytes } = require('node:crypto')
const { readFileSync } = require('node:fs')

const viewType = 'parquetLens.table'

function activate(context) {
  const media = vscode.Uri.joinPath(context.extensionUri, 'media')
  const provider = {
    openCustomDocument(uri) {
      if (!['file', 'vscode-remote'].includes(uri.scheme)) {
        throw Error('Parquet Lens requires a file on disk.')
      }
      return { uri, dispose() {} }
    },
    resolveCustomEditor(document, panel) {
      const webview = panel.webview
      webview.options = { enableScripts: true, localResourceRoots: [media] }
      const send = message => webview.postMessage(message)
      let worker
      function stop() {
        worker?.removeAllListeners('message')
        worker?.terminate()
        worker = undefined
      }
      panel.onDidDispose(stop)
      webview.onDidReceiveMessage(message => {
        if (message.kind === 'open') {
          stop()
          const reader = new Worker(context.asAbsolutePath('dist/reader.cjs'), {
            workerData: document.uri.fsPath
          })
          worker = reader
          reader.on('message', send)
          reader.on('error', error => {
            if (worker === reader) send({ kind: 'error', message: error.message })
          })
        } else if (message.kind === 'page') {
          worker?.postMessage(message.page)
        }
      })
      const asset = name => webview.asWebviewUri(vscode.Uri.joinPath(media, name)).toString()
      webview.html = readFileSync(context.asAbsolutePath('media/index.html'), 'utf8')
        .replaceAll('{{nonce}}', randomBytes(18).toString('hex'))
        .replace('{{source}}', webview.cspSource)
        .replace('{{style}}', asset('style.css'))
        .replace('{{script}}', asset('view.js'))
    }
  }
  context.subscriptions.push(
    vscode.window.registerCustomEditorProvider(viewType, provider, {
      webviewOptions: { retainContextWhenHidden: true }
    }),
    vscode.commands.registerCommand('parquetLens.open', async uri => {
      if (!uri) {
        const files = await vscode.window.showOpenDialog({
          canSelectMany: false, filters: { Parquet: ['parquet', 'pq', 'parq'] }
        })
        uri = files?.[0]
      }
      if (uri) await vscode.commands.executeCommand('vscode.openWith', uri, viewType)
    })
  )
}

module.exports = { activate }
