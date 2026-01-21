'use client';

import { Device } from '@/lib/storage';
import DeviceCard from './DeviceCard';

interface DeviceListProps {
  devices: Device[];
  onSelectDevice: (device: Device) => void;
  isLoading?: boolean;
}

export default function DeviceList({ devices, onSelectDevice, isLoading }: DeviceListProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <svg className="animate-spin h-6 w-6 text-slate-400" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    );
  }

  if (devices.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <svg
            className="w-8 h-8 text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.14 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"
            />
          </svg>
        </div>
        <p className="text-slate-500 font-medium">No devices nearby</p>
        <p className="text-sm text-slate-400 mt-1">
          Open QuickDrop on another device to connect
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      {devices.map((device) => (
        <DeviceCard
          key={device.id}
          device={device}
          onClick={() => onSelectDevice(device)}
        />
      ))}
    </div>
  );
}
