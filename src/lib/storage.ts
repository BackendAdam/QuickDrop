import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';

const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
const DEVICES_FILE = path.join(UPLOADS_DIR, 'devices.json');
const INBOX_DIR = path.join(UPLOADS_DIR, 'inbox');
const MAX_INBOX_ITEMS = 50;
const DEVICE_ONLINE_THRESHOLD_MS = 30000; // 30 seconds

export interface Device {
  id: string;
  name: string;
  lastSeen: number;
}

export interface InboxItem {
  id: string;
  type: 'file' | 'text';
  fromDeviceId: string;
  fromDeviceName: string;
  createdAt: string;
  filename?: string;
  originalName?: string;
  size?: number;
  content?: string;
}

// Ensure uploads directory exists
export async function ensureUploadsDir(): Promise<void> {
  try {
    await fs.access(UPLOADS_DIR);
  } catch {
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
  }
}

// ============================================
// Device Management
// ============================================

// Load devices from storage
async function loadDevices(): Promise<Device[]> {
  try {
    const data = await fs.readFile(DEVICES_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// Save devices to storage
async function saveDevices(devices: Device[]): Promise<void> {
  await ensureUploadsDir();
  await fs.writeFile(DEVICES_FILE, JSON.stringify(devices, null, 2));
}

// Get all registered devices
export async function getDevices(): Promise<Device[]> {
  await ensureUploadsDir();
  return loadDevices();
}

// Register a new device or update existing
export async function registerDevice(id: string, name: string): Promise<Device> {
  await ensureUploadsDir();
  const devices = await loadDevices();
  const existingIndex = devices.findIndex(d => d.id === id);

  const device: Device = {
    id,
    name,
    lastSeen: Date.now(),
  };

  if (existingIndex !== -1) {
    devices[existingIndex] = device;
  } else {
    devices.push(device);
  }

  await saveDevices(devices);
  return device;
}

// Update device heartbeat
export async function updateDeviceHeartbeat(id: string): Promise<void> {
  const devices = await loadDevices();
  const device = devices.find(d => d.id === id);

  if (device) {
    device.lastSeen = Date.now();
    await saveDevices(devices);
  }
}

// Update device name
export async function updateDeviceName(id: string, name: string): Promise<void> {
  const devices = await loadDevices();
  const device = devices.find(d => d.id === id);

  if (device) {
    device.name = name;
    device.lastSeen = Date.now();
    await saveDevices(devices);
  }
}

// Get online devices (optionally excluding a specific device)
export async function getOnlineDevices(excludeId?: string): Promise<Device[]> {
  const devices = await loadDevices();
  const now = Date.now();

  return devices.filter(d => {
    const isOnline = now - d.lastSeen < DEVICE_ONLINE_THRESHOLD_MS;
    const isExcluded = excludeId && d.id === excludeId;
    return isOnline && !isExcluded;
  });
}

// Get device by ID
export async function getDevice(id: string): Promise<Device | null> {
  const devices = await loadDevices();
  return devices.find(d => d.id === id) || null;
}

// ============================================
// Inbox Management
// ============================================

// Ensure inbox directory exists
async function ensureInboxDir(): Promise<void> {
  try {
    await fs.access(INBOX_DIR);
  } catch {
    await fs.mkdir(INBOX_DIR, { recursive: true });
  }
}

// Get inbox file path for a device
function getInboxPath(deviceId: string): string {
  return path.join(INBOX_DIR, `${deviceId}.json`);
}

// Load inbox items for a device
async function loadInbox(deviceId: string): Promise<InboxItem[]> {
  try {
    const data = await fs.readFile(getInboxPath(deviceId), 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// Save inbox items for a device
async function saveInbox(deviceId: string, items: InboxItem[]): Promise<void> {
  await ensureInboxDir();
  await fs.writeFile(getInboxPath(deviceId), JSON.stringify(items, null, 2));
}

// Get inbox items for a device
export async function getInbox(deviceId: string): Promise<InboxItem[]> {
  await ensureInboxDir();
  return loadInbox(deviceId);
}

// Add item to a device's inbox
export async function addToInbox(
  targetDeviceId: string,
  item: Omit<InboxItem, 'id'>
): Promise<InboxItem> {
  await ensureInboxDir();
  const inbox = await loadInbox(targetDeviceId);

  const newItem: InboxItem = {
    ...item,
    id: crypto.randomUUID(),
  };

  inbox.unshift(newItem);

  // Keep only last MAX_INBOX_ITEMS
  const trimmed = inbox.slice(0, MAX_INBOX_ITEMS);
  await saveInbox(targetDeviceId, trimmed);

  return newItem;
}

// Delete a specific inbox item
export async function deleteInboxItem(deviceId: string, itemId: string): Promise<boolean> {
  const inbox = await loadInbox(deviceId);
  const index = inbox.findIndex(item => item.id === itemId);

  if (index === -1) {
    return false;
  }

  // If it's a file, delete the file from storage
  const item = inbox[index];
  if (item.type === 'file' && item.filename) {
    try {
      await fs.unlink(path.join(UPLOADS_DIR, item.filename));
    } catch {
      // File might already be deleted
    }
  }

  inbox.splice(index, 1);
  await saveInbox(deviceId, inbox);

  return true;
}

// Clear all inbox items for a device
export async function clearInbox(deviceId: string): Promise<void> {
  const inbox = await loadInbox(deviceId);

  // Delete all files from storage
  for (const item of inbox) {
    if (item.type === 'file' && item.filename) {
      try {
        await fs.unlink(path.join(UPLOADS_DIR, item.filename));
      } catch {
        // File might already be deleted
      }
    }
  }

  await saveInbox(deviceId, []);
}

// Save a file sent to a device's inbox
export async function saveInboxFile(
  targetDeviceId: string,
  file: File,
  fromDeviceId: string,
  fromDeviceName: string
): Promise<InboxItem> {
  await ensureUploadsDir();

  const id = crypto.randomUUID();
  const ext = path.extname(file.name);
  const filename = `inbox-${id}${ext}`;
  const filePath = path.join(UPLOADS_DIR, filename);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(filePath, buffer);

  return addToInbox(targetDeviceId, {
    type: 'file',
    fromDeviceId,
    fromDeviceName,
    createdAt: new Date().toISOString(),
    filename,
    originalName: file.name,
    size: file.size,
  });
}

// Get inbox file for download
export async function getInboxFile(
  deviceId: string,
  itemId: string
): Promise<{ buffer: Buffer; item: InboxItem } | null> {
  const inbox = await loadInbox(deviceId);
  const item = inbox.find(i => i.id === itemId);

  if (!item || item.type !== 'file' || !item.filename) {
    return null;
  }

  try {
    const filePath = path.join(UPLOADS_DIR, item.filename);
    const buffer = await fs.readFile(filePath);
    return { buffer, item };
  } catch {
    return null;
  }
}
