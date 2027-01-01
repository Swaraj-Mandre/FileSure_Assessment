// Turns a Claude Code chat file (.jsonl) into Markdown. It copies, it does not rewrite:
// every message from Swaraj and every saved reply from Claude appears word for word, in order.
// Usage: node scripts/export-chat.mjs <chat.jsonl> <output.md>
import { readFileSync, writeFileSync } from 'node:fs'

const [input, output] = process.argv.slice(2)
const rows = readFileSync(input, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line))
const time = (row) => new Date(row.timestamp).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })

const parts = []
let speaker = ''
const say = (who, row, text) => {
  if (who !== speaker) parts.push(`## ${who} (${time(row)})`)
  speaker = who
  parts.push(text)
}
const fromUser = (row, content) => {
  const blocks = typeof content === 'string' ? [{ type: 'text', text: content }] : content
  const text = blocks.flatMap((b) => (b.type === 'text' ? [b.text] : b.type === 'image' ? ['*[screenshot]*'] : []))
  if (text.length) { speaker = ''; say('Swaraj', row, text.join('\n\n')) }
}

for (const row of rows) {
  if (row.isSidechain || row.isMeta) continue
  if (row.type === 'user') fromUser(row, row.message.content)
  // Messages sent while Claude was still working are stored separately.
  if (row.type === 'attachment' && row.attachment.type === 'queued_command' && row.attachment.commandMode === 'prompt') fromUser(row, row.attachment.prompt)
  if (row.type === 'assistant') {
    for (const block of row.message.content) {
      if (block.type === 'text') say('Claude', row, block.text)
      if (block.type === 'tool_use') say('Claude', row, `> \`${block.name}\` ${block.input.description ?? block.input.query ?? block.input.url ?? ''}`.trim())
    }
  }
}

const top = `# Claude Code chat: company search

Exported by \`scripts/export-chat.mjs\`, not rewritten. Every message from Swaraj is here word for word. Claude's replies are copied word for word from the saved chat file, in order, in India time. A short status reply sent while Claude was busy may be missing, because the app does not save those to that file.

Left out: what the tools printed, the commands and code sent to them (shown as one line starting with \`>\`; the code is in this repository), and Claude's private reasoning. Screenshots appear as *[screenshot]*. Early in the chat Claude opened Swaraj's resume and application notes, which hold personal details, and that is why tool output is not published.`

writeFileSync(output, [top, ...parts].join('\n\n') + '\n')
console.log(`Wrote ${parts.length} parts`)
