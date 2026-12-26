import { parentPort, workerData } from 'node:worker_threads'
import { asyncBufferFromFile, parquetMetadataAsync, parquetRead, parquetSchema } from 'hyparquet'
import { compressors } from 'hyparquet-compressors'

function describe({ element, children }) {
  const { name, logical_type, converted_type, type } = element
  const label = logical_type?.type || converted_type || type || 'struct'
  return { name, type: label.toLowerCase(), children: children.map(describe) }
}

// VS Code's message transport is JSON. Preserve integer precision and binary data.
function encode(_, value) {
  if (typeof value === 'bigint') return value.toString()
  if (typeof value === 'number' && !Number.isFinite(value)) return String(value)
  if (value instanceof Uint8Array) return '0x' + Buffer.from(value).toString('hex')
  if (value instanceof Map) return Object.fromEntries(value)
  return value
}

async function start() {
  const file = await asyncBufferFromFile(workerData)
  const metadata = await parquetMetadataAsync(file)
  const total = Number(metadata.num_rows)
  if (!Number.isSafeInteger(total) || total < 0) throw Error('Unsupported row count')
  const columns = parquetSchema(metadata).children.map(describe)
  const size = Math.max(1, Math.min(100, Math.floor(10000 / Math.max(columns.length, 1))))
  const pages = Math.max(1, Math.ceil(total / size))
  parentPort.postMessage({ kind: 'schema', columns, total, size, pages })
  let busy = false
  parentPort.on('message', async page => {
    if (busy || !Number.isInteger(page) || page < 1 || page > pages) return
    busy = true
    try {
      const rowStart = (page - 1) * size
      const rowEnd = Math.min(total, rowStart + size)
      let rows = []
      if (total) {
        await parquetRead({ file, metadata, compressors, rowStart, rowEnd,
          utf8: false, onComplete: values => { rows = values } })
      }
      parentPort.postMessage({ kind: 'page', page, rowStart, rows: JSON.parse(JSON.stringify(rows, encode)) })
    } catch (error) {
      report(error)
    } finally {
      busy = false
    }
  })
}

function report(error) {
  parentPort.postMessage({ kind: 'error', message: error.message || String(error) })
}
start().catch(report)
