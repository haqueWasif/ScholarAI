## Packages
react-markdown | Rendering the generated document content
remark-gfm | GitHub flavored markdown support for tables and lists
html2pdf.js | Client-side export of documents to PDF
lucide-react | High-quality icons
date-fns | Date formatting for history

## Notes
The Chat feature assumes SSE (Server-Sent Events) from POST /api/documents/:documentId/chat, returning chunks as lines of `data: {"content": "...", "done": true}`.
Document generation uses POST /api/documents/generate and might take 10-30 seconds, requiring a persistent loading state.
