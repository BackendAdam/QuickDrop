# Project: QuickDrop (Personal AirDrop Clone)

## Overview
A simple self-hosted web app for transferring files and text between devices on the same network. No authentication, no accounts — just upload and download.

## Tech Stack (non-negotiable)
- Next.js 15 (App Router)
- TypeScript strict mode
- Tailwind CSS
- NO database — use filesystem storage
- NO authentication

## Commands (run constantly)
```bash
npm run dev      # Development server
npm run build    # Must pass before considering done
npm run lint     # Fix all errors
npx tsc --noEmit # TypeScript check
```

## Architecture

### File Structure
```
src/
├── app/
│   ├── page.tsx           # Main UI (upload form + text box + recent items)
│   ├── layout.tsx         # Root layout
│   ├── api/
│   │   ├── upload/route.ts    # POST: upload files
│   │   ├── text/route.ts      # POST: save text, GET: get recent texts
│   │   ├── files/route.ts     # GET: list files
│   │   └── files/[id]/route.ts # GET: download specific file
│   └── globals.css
├── components/
│   ├── UploadZone.tsx     # Drag-and-drop file upload
│   ├── TextInput.tsx      # Text paste/input area
│   ├── FileList.tsx       # List of uploaded files with download links
│   └── TextList.tsx       # List of saved text snippets
└── lib/
    └── storage.ts         # File system operations
```

### Storage
- Files stored in: `./uploads/` directory (create if not exists)
- Text snippets stored in: `./uploads/texts.json` (array of {id, content, timestamp})
- Generate unique IDs with crypto.randomUUID()
- Keep last 50 items max (auto-cleanup old ones)

## UI Requirements

### Main Page Layout
1. **Header**: "QuickDrop" title + subtitle "Drop files or text, grab from anywhere"
2. **Upload Section**:
   - Large drag-and-drop zone (dashed border, accepts any file type)
   - "or click to browse" text
   - Show upload progress
3. **Text Section**:
   - Large textarea for pasting text
   - "Save Text" button
   - Character count
4. **Recent Items Section**:
   - Two columns: Files | Text Snippets
   - Each file shows: name, size, timestamp, download button, copy link button
   - Each text shows: preview (first 100 chars), timestamp, copy button, delete button
   - Items sorted by most recent first

### Styling
- Clean, minimal design
- Mobile-responsive (works on iPad)
- Light theme
- Use Tailwind's slate color palette
- Generous padding and spacing
- Large touch targets for mobile

## API Specifications

### POST /api/upload
- Accept: multipart/form-data
- Store file in ./uploads/ with unique filename
- Return: { id, filename, originalName, size, url }

### GET /api/files
- Return: Array of { id, filename, originalName, size, createdAt, url }

### GET /api/files/[id]
- Return: File download (with original filename)

### POST /api/text
- Body: { content: string }
- Return: { id, content, createdAt }

### GET /api/text
- Return: Array of { id, content, createdAt }

### DELETE /api/text/[id]
- Delete specific text snippet

## IMPORTANT: Autonomous Work Protocol

1. **Run build after every significant change** — do not accumulate errors
2. **Run lint and fix issues immediately**
3. **Test the dev server works** after implementing each feature
4. **Commit after each working milestone**:
   - Initial setup + layout
   - File upload working
   - File listing + download working
   - Text save/load working
   - Polish and cleanup

## IMPORTANT: Error Handling

- If build fails, fix it immediately before continuing
- If stuck on same error for 3+ attempts, document in BLOCKERS.md and continue
- Handle edge cases: empty uploads, large files (limit 100MB), missing directories

## Success Criteria (ALL must pass)

- [ ] `npm run build` passes with no errors
- [ ] `npm run lint` passes with no errors
- [ ] `npx tsc --noEmit` passes with no errors
- [ ] Can drag-drop a file and see it appear in the list
- [ ] Can download uploaded files
- [ ] Can paste text and save it
- [ ] Can copy saved text to clipboard
- [ ] UI is responsive on mobile
- [ ] ./uploads directory is created automatically

## DO NOT

- Add authentication
- Add a database
- Over-engineer — keep it simple
- Use deprecated Next.js patterns (no pages/ directory)
- Leave TypeScript errors
- Leave console.log statements in final code
