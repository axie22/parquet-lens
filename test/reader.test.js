const test = require('node:test')
const assert = require('node:assert/strict')
const { once } = require('node:events')
const { Worker } = require('node:worker_threads')
const path = require('node:path')

async function open(t, filename) {
  const worker = new Worker(path.join(__dirname, '../dist/reader.cjs'), {
    workerData: path.join(__dirname, filename)
  })
  t.after(() => worker.terminate())
  const receive = async () => (await once(worker, 'message', { signal: AbortSignal.timeout(5000) }))[0]
  return {
    metadata: await receive(),
    page(number) {
      worker.postMessage(number)
      return receive()
    }
  }
}

test('nested Zstandard data spans row groups and ends with a partial page', async t => {
  const { metadata, page } = await open(t, 'nested.parquet')
  assert.equal(metadata.total, 103)
  assert.equal(metadata.pages, 2)
  assert.equal(metadata.columns[1].type, 'list')
  const last = await page(2)
  assert.equal(last.rowStart, 100)
  assert.equal(last.rows.length, 3)
  assert.equal(last.rows[2][1][0].content, 'Message 102')
  const first = await page(1)
  assert.equal(first.rows.length, 100)
  assert.equal(first.rows[99][1][0].content, 'Message 99')
  assert.equal(first.rows[1][0], '1152921504606846977')
  assert.equal(first.rows[0][2], null)
  assert.equal(first.rows[0][3], '0x00ff')
})

test('empty files retain their schema', async t => {
  const { metadata, page } = await open(t, 'empty.parquet')
  assert.equal(metadata.columns.length, 4)
  assert.equal(metadata.total, 0)
  assert.deepEqual((await page(1)).rows, [])
})

test('reports invalid files', async t => {
  const { metadata } = await open(t, 'reader.test.js')
  assert.equal(metadata.kind, 'error')
  assert.ok(metadata.message)
})
