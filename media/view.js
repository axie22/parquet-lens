const vscode = acquireVsCodeApi()
const $ = selector => document.querySelector(selector)
const number = n => n.toLocaleString()
const filter = $('#filter')
const pageBox = $('#page')
const aside = $('aside')
const content = $('#content')
let schema, data, selected, raw, chat
let jsonView = false

function element(tag, text, className) {
  const node = document.createElement(tag)
  node.textContent = text
  if (className) node.className = className
  return node
}

function status(message, error = false) {
  $('#status').textContent = message
  $('#status').hidden = !message
  $('#status').classList.toggle('error', error)
}

function lock(busy) {
  filter.disabled = pageBox.disabled = $('#schema').disabled = busy
  $('#prev').disabled = busy || data.page === 1
  $('#next').disabled = busy || data.page === schema.pages
}

function closePanel() {
  aside.hidden = true
  selected?.classList.remove('selected')
  selected = raw = chat = undefined
  $('#schema').setAttribute('aria-pressed', 'false')
  content.replaceChildren()
}

function load(page) {
  closePanel()
  lock(true)
  page = Math.max(1, Math.min(schema.pages, Math.trunc(page) || 1))
  pageBox.value = page
  status('Reading page ' + number(page) + '…')
  $('tbody').replaceChildren()
  $('#range').textContent = ''
  vscode.postMessage({ kind: 'page', page })
}

function isChat(value) {
  return Array.isArray(value) && value.length > 0 &&
    value.every(m => typeof m?.role === 'string' && typeof m.content === 'string')
}

function preview(value) {
  if (value === null) return 'null'
  if (isChat(value)) return value[0].content
  if (typeof value !== 'object') return String(value)
  return JSON.stringify(value)
}

function matches(value, query) {
  if (value !== null && typeof value === 'object') {
    return Object.values(value).some(item => matches(item, query))
  }
  return String(value).toLowerCase().includes(query)
}

function renderTable() {
  closePanel()
  const query = filter.value.toLowerCase()
  const body = $('tbody')
  body.replaceChildren()
  data.rows.forEach((row, i) => {
    if (query && !matches(row, query)) return
    const index = data.rowStart + i + 1
    const tr = body.insertRow()
    tr.append(element('th', number(index)))
    row.forEach((value, j) => {
      const td = tr.insertCell()
      const text = preview(value)
      td.textContent = text.length > 240 ? text.slice(0, 240) + '…' : text
      td.tabIndex = 0
      if (value === null) td.className = 'null'
      else if (isChat(value)) td.prepend(element('span', value.length, 'messages'))
      else if (/^(u?int|float|double|decimal)/.test(schema.columns[j].type)) td.className = 'numeric'
      else if (typeof value === 'boolean') td.className = 'boolean'
      td.onclick = () => inspect(td, value, index, schema.columns[j].name)
    })
  })
  const start = data.rowStart
  $('#range').textContent = query ? body.rows.length + ' of ' + data.rows.length + ' on page'
    : data.rows.length ? 'Rows ' + number(start + 1) + '–' + number(start + data.rows.length) : ''
  status(!data.rows.length ? 'This file has no rows.' : !body.rows.length ? 'No matches on this page.' : '')
  $('#grid').scrollTop = 0
}

function showValue() {
  $('#mode').hidden = !chat
  $('#mode').textContent = jsonView ? 'Messages' : 'JSON'
  content.replaceChildren()
  if (chat && !jsonView) {
    for (const message of chat) {
      content.append(element('strong', message.role, 'role'), element('p', message.content))
    }
  } else content.append(element('pre', raw))
  content.scrollTop = 0
}

function inspect(td, value, index, column) {
  closePanel()
  selected = td
  td.classList.add('selected')
  raw = typeof value === 'string' ? value : JSON.stringify(value, null, 2)
  chat = isChat(value) ? value : undefined
  $('#title').textContent = column + ' · Row ' + number(index)
  $('#copy').textContent = 'Copy'
  $('#copy').hidden = false
  aside.hidden = false
  showValue()
  td.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}

function field(column) {
  const node = element(column.children.length ? 'details' : 'div', '', 'field')
  const label = element(column.children.length ? 'summary' : 'span', column.name)
  label.append(element('small', column.type))
  node.append(label, ...column.children.map(field))
  return node
}

$('#schema').onclick = () => {
  const open = !aside.hidden && !selected
  closePanel()
  if (open) return
  $('#schema').setAttribute('aria-pressed', 'true')
  $('#title').textContent = 'Schema'
  $('#mode').hidden = $('#copy').hidden = true
  content.append(...schema.columns.map(field))
  aside.hidden = false
}
$('#close').onclick = closePanel
$('#mode').onclick = () => { jsonView = !jsonView; showValue() }
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(raw)
    $('#copy').textContent = 'Copied'
  } catch {
    $('#copy').textContent = 'Copy failed'
  }
  setTimeout(() => { $('#copy').textContent = 'Copy' }, 1500)
}
filter.oninput = renderTable
$('#prev').onclick = () => load(data.page - 1)
$('#next').onclick = () => load(data.page + 1)
pageBox.onchange = () => load(pageBox.valueAsNumber || data.page)
pageBox.onkeydown = event => { if (event.key === 'Enter') pageBox.blur() }
document.onkeydown = event => {
  if (event.key === 'Escape') closePanel()
  if (event.target.tagName === 'TD' && event.key === 'Enter') event.target.click()
}

window.addEventListener('message', ({ data: message }) => {
  if (message.kind === 'schema') {
    schema = message
    $('#summary').textContent = number(schema.total) + ' rows · ' + number(schema.columns.length) + ' columns'
    pageBox.max = schema.pages
    $('#pages').textContent = 'of ' + number(schema.pages)
    const head = element('tr', '')
    head.append(element('th', '#'))
    for (const column of schema.columns) {
      const th = element('th', column.name)
      th.title = column.name
      th.append(element('small', column.type))
      head.append(th)
    }
    $('thead').replaceChildren(head)
    load(vscode.getState()?.page || 1)
  } else if (message.kind === 'page') {
    data = message
    vscode.setState({ page: data.page })
    renderTable()
    lock(false)
  } else if (message.kind === 'error') {
    status('Could not read Parquet data. ' + message.message, true)
  }
})
function openFile() {
  lock(true)
  closePanel()
  filter.value = ''
  $('thead').replaceChildren()
  $('tbody').replaceChildren()
  $('#range').textContent = $('#pages').textContent = ''
  $('#summary').textContent = 'Parquet Lens'
  status('Reading Parquet metadata…')
  vscode.postMessage({ kind: 'open' })
}
$('#reload').onclick = openFile
openFile()
