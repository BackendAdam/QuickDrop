import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';

const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
const TEXTS_FILE = path.join(UPLOADS_DIR, 'texts.json');
const MAX_ITEMS = 50;

export interface FileMetadata {
  id: string;
  filename: string;
  originalName: string;
  size: number;
  createdAt: string;
  url: string;
}

export interface TextEntry {
  id: string;
  content: string;
  createdAt: string;
}

// Ensure uploads directory exists
export async function ensureUploadsDir(): Promise<void> {
  try {
    await fs.access(UPLOADS_DIR);
  } catch {
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
  }
}

// Save uploaded file
export async function saveFile(file: File): Promise<FileMetadata> {
  await ensureUploadsDir();

  const id = crypto.randomUUID();
  const ext = path.extname(file.name);
  const filename = `${id}${ext}`;
  const filePath = path.join(UPLOADS_DIR, filename);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(filePath, buffer);

  const metadata: FileMetadata = {
    id,
    filename,
    originalName: file.name,
    size: file.size,
    createdAt: new Date().toISOString(),
    url: `/api/files/${id}`,
  };

  // Save metadata
  await saveFileMetadata(metadata);

  return metadata;
}

// Load file metadata index
async function loadFileMetadataIndex(): Promise<FileMetadata[]> {
  const indexPath = path.join(UPLOADS_DIR, 'files.json');
  try {
    const data = await fs.readFile(indexPath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// Save file metadata to index
async function saveFileMetadata(metadata: FileMetadata): Promise<void> {
  const indexPath = path.join(UPLOADS_DIR, 'files.json');
  const files = await loadFileMetadataIndex();
  files.unshift(metadata);

  // Keep only last MAX_ITEMS
  const trimmed = files.slice(0, MAX_ITEMS);

  // Delete old files beyond limit
  for (const oldFile of files.slice(MAX_ITEMS)) {
    try {
      await fs.unlink(path.join(UPLOADS_DIR, oldFile.filename));
    } catch {
      // Ignore errors when deleting old files
    }
  }

  await fs.writeFile(indexPath, JSON.stringify(trimmed, null, 2));
}

// Get all files
export async function getFiles(): Promise<FileMetadata[]> {
  await ensureUploadsDir();
  return loadFileMetadataIndex();
}

// Get single file by ID
export async function getFile(id: string): Promise<{ buffer: Buffer; metadata: FileMetadata } | null> {
  const files = await loadFileMetadataIndex();
  const metadata = files.find(f => f.id === id);

  if (!metadata) {
    return null;
  }

  try {
    const filePath = path.join(UPLOADS_DIR, metadata.filename);
    const buffer = await fs.readFile(filePath);
    return { buffer, metadata };
  } catch {
    return null;
  }
}

// Delete file by ID
export async function deleteFile(id: string): Promise<boolean> {
  const files = await loadFileMetadataIndex();
  const fileIndex = files.findIndex(f => f.id === id);

  if (fileIndex === -1) {
    return false;
  }

  const metadata = files[fileIndex];

  try {
    await fs.unlink(path.join(UPLOADS_DIR, metadata.filename));
  } catch {
    // File might already be deleted
  }

  files.splice(fileIndex, 1);
  const indexPath = path.join(UPLOADS_DIR, 'files.json');
  await fs.writeFile(indexPath, JSON.stringify(files, null, 2));

  return true;
}

// Load text entries
async function loadTexts(): Promise<TextEntry[]> {
  try {
    const data = await fs.readFile(TEXTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// Save text content
export async function saveText(content: string): Promise<TextEntry> {
  await ensureUploadsDir();

  const entry: TextEntry = {
    id: crypto.randomUUID(),
    content,
    createdAt: new Date().toISOString(),
  };

  const texts = await loadTexts();
  texts.unshift(entry);

  // Keep only last MAX_ITEMS
  const trimmed = texts.slice(0, MAX_ITEMS);
  await fs.writeFile(TEXTS_FILE, JSON.stringify(trimmed, null, 2));

  return entry;
}

// Get all text entries
export async function getTexts(): Promise<TextEntry[]> {
  await ensureUploadsDir();
  return loadTexts();
}

// Delete text by ID
export async function deleteText(id: string): Promise<boolean> {
  const texts = await loadTexts();
  const index = texts.findIndex(t => t.id === id);

  if (index === -1) {
    return false;
  }

  texts.splice(index, 1);
  await fs.writeFile(TEXTS_FILE, JSON.stringify(texts, null, 2));

  return true;
}
