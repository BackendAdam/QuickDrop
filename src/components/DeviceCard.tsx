'use client';

import { Device } from '@/lib/storage';

interface DeviceCardProps {
  device: Device;
  onClick: () => void;
}

export default function DeviceCard({ device, onClick }: DeviceCardProps) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center p-4 bg-white border border-slate-200 rounded-xl
                 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer
                 min-w-[120px]"
    >
      <div className="relative">
        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-2">
          <svg
            className="w-6 h-6 text-slate-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>
        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
      </div>
      <span className="text-sm font-medium text-slate-700 text-center truncate max-w-[100px]">
        {device.name}
      </span>
    </button>
  );
}
