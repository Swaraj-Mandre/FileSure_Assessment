// Turns a Claude Code chat file (.jsonl) into Markdown. It copies, it does not rewrite:
// every message from Swaraj and every saved reply from Claude appears word for word, in order.
// Usage: node scripts/export-chat.mjs <chat.jsonl> <output.md>
import { readFileSync, writeFileSync } from 'node:fs'

const [input, output] = process.argv.slice(2)
const rows = readFileSync(input, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line))
const time = (row) => new Date(row.timestamp).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })

const APP = 'Claude Code app, automatic, not written by Swaraj'
const parts = []
let speaker = ''
const say = (who, row, text) => {
  // One level above the headings used inside messages, so it is clear who is speaking.
  if (who !== speaker) parts.push('---', `# ${who} (${time(row)})`)
  speaker = who
  parts.push(text)
}
const fromUser = (row, content) => {
  const blocks = typeof content === 'string' ? [{ type: 'text', text: content }] : content
  const text = blocks.flatMap((b) => (b.type === 'text' ? [b.text] : b.type === 'image' ? ['*[screenshot]*'] : []))
  if (!text.length) return
  speaker = ''
  // The app stores its own notes as if the user sent them. Its summary of a long chat is not part of the chat.
  if (row.isCompactSummary) say(APP, row, '*[The app\'s automatic summary was here. It is left out: see the note at the top.]*')
  else say(text[0].startsWith('<local-command-') ? APP : 'Swaraj', row, text.join('\n\n'))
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

**Automatic summary left out.** When the chat got long, the Claude Code app wrote its own summary of it and saved that as if Swaraj had sent it. It is not a message from Swaraj or a reply from Claude, and it contained local folder paths and the names of private files, so it is excluded. Its place in the chat is marked. No message was changed or removed.

Left out: what the tools printed, the commands and code sent to them (shown as one line starting with \`>\`; the code is in this repository), Claude's private reasoning, and the short recap and button boxes the app shows beside a reply. Screenshots appear as *[screenshot]*. Early in the chat Claude opened Swaraj's resume and application notes, which hold personal details, and that is why tool output is not published. File links inside replies were made for the app, so some do not open here.`

writeFileSync(output, [top, ...parts].join('\n\n') + '\n')
console.log(`Wrote ${parts.length} parts`)
