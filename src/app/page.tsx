'use client';

import { useState, useCallback, useEffect } from 'react';
import DeviceNameModal from '@/components/DeviceNameModal';
import DeviceList from '@/components/DeviceList';
import DeviceSettings from '@/components/DeviceSettings';
import SendPanel from '@/components/SendPanel';
import Inbox from '@/components/Inbox';
import { Device, InboxItem } from '@/lib/storage';

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

export default function Home() {
  const [showDeviceModal, setShowDeviceModal] = useState(false);
  const [deviceName, setDeviceName] = useState<string | null>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [devicesLoading, setDevicesLoading] = useState(true);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [inboxItems, setInboxItems] = useState<InboxItem[]>([]);
  const [inboxLoading, setInboxLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  // Check for existing device cookie on mount
  useEffect(() => {
    const existingDeviceId = getCookie('quickdrop-device-id');
    const existingDeviceName = getCookie('quickdrop-device-name');

    if (existingDeviceId && existingDeviceName) {
      setDeviceName(existingDeviceName);
    } else {
      setShowDeviceModal(true);
    }
    setIsInitialized(true);
  }, []);

  // Register device
  const handleRegisterDevice = async (name: string) => {
    const response = await fetch('/api/devices/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });

    if (!response.ok) {
      throw new Error('Failed to register device');
    }

    setDeviceName(name);
    setShowDeviceModal(false);
  };

  // Update device name
  const handleUpdateDeviceName = async (name: string) => {
    const response = await fetch('/api/devices/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });

    if (!response.ok) {
      throw new Error('Failed to update device name');
    }

    setDeviceName(name);
  };

  // Fetch online devices
  const fetchDevices = useCallback(async () => {
    try {
      const response = await fetch('/api/devices');
      if (response.ok) {
        const data = await response.json();
        setDevices(data);
      }
    } catch {
      // Silently fail on device fetch errors
    } finally {
      setDevicesLoading(false);
    }
  }, []);

  // Fetch inbox items
  const fetchInbox = useCallback(async () => {
    try {
      const response = await fetch('/api/inbox');
      if (response.ok) {
        const data = await response.json();
        setInboxItems(data);
      }
    } catch {
      // Silently fail on inbox fetch errors
    } finally {
      setInboxLoading(false);
    }
  }, []);

  // Send heartbeat
  const sendHeartbeat = useCallback(async () => {
    try {
      await fetch('/api/devices/heartbeat', { method: 'POST' });
    } catch {
      // Silently fail on heartbeat errors
    }
  }, []);

  // Setup polling intervals
  useEffect(() => {
    if (!deviceName) return;

    // Initial fetch
    fetchDevices();
    fetchInbox();
    sendHeartbeat();

    // Heartbeat every 10 seconds
    const heartbeatInterval = setInterval(sendHeartbeat, 10000);

    // Device list refresh every 5 seconds
    const devicesInterval = setInterval(fetchDevices, 5000);

    // Inbox refresh every 5 seconds
    const inboxInterval = setInterval(fetchInbox, 5000);

    return () => {
      clearInterval(heartbeatInterval);
      clearInterval(devicesInterval);
      clearInterval(inboxInterval);
    };
  }, [deviceName, fetchDevices, fetchInbox, sendHeartbeat]);

  const handleSelectDevice = (device: Device) => {
    setSelectedDevice(device);
  };

  const handleSendComplete = () => {
    // Optionally refresh something or show a notification
  };

  // Don't render until initialized
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <svg className="animate-spin h-8 w-8 text-slate-400" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-800 mb-1">QuickDrop</h1>
            <p className="text-lg text-slate-500">Send files or text to any device, anywhere</p>
          </div>
          {deviceName && (
            <DeviceSettings
              deviceName={deviceName}
              onUpdateName={handleUpdateDeviceName}
            />
          )}
        </header>

        {/* Nearby Devices Section */}
        {deviceName && (
          <section className="bg-white rounded-2xl shadow-sm p-6 mb-6">
            <h2 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              Nearby Devices
            </h2>
            <DeviceList
              devices={devices}
              onSelectDevice={handleSelectDevice}
              isLoading={devicesLoading}
            />
          </section>
        )}

        {/* Inbox Section */}
        {deviceName && (
          <section className="bg-white rounded-2xl shadow-sm p-6 mb-6">
            <h2 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              Inbox
              {inboxItems.length > 0 && (
                <span className="bg-blue-500 text-white text-xs font-medium px-2 py-0.5 rounded-full">
                  {inboxItems.length}
                </span>
              )}
            </h2>
            <Inbox
              items={inboxItems}
              onRefresh={fetchInbox}
              isLoading={inboxLoading}
            />
          </section>
        )}

        {/* Footer */}
        <footer className="text-center mt-8 text-sm text-slate-400">
          <p>QuickDrop - Simple file and text sharing on your network</p>
        </footer>
      </div>

      {/* Device Name Modal */}
      {showDeviceModal && (
        <DeviceNameModal onRegister={handleRegisterDevice} />
      )}

      {/* Send Panel */}
      {selectedDevice && (
        <SendPanel
          targetDevice={selectedDevice}
          onClose={() => setSelectedDevice(null)}
          onSendComplete={handleSendComplete}
        />
      )}
    </div>
  );
}
