'use client';

import { useState, useCallback } from 'react';
import UploadZone from '@/components/UploadZone';
import TextInput from '@/components/TextInput';
import FileList from '@/components/FileList';
import TextList from '@/components/TextList';

export default function Home() {
  const [fileRefreshTrigger, setFileRefreshTrigger] = useState(0);
  const [textRefreshTrigger, setTextRefreshTrigger] = useState(0);

  const handleFileUploadComplete = useCallback(() => {
    setFileRefreshTrigger(prev => prev + 1);
  }, []);

  const handleTextSaveComplete = useCallback(() => {
    setTextRefreshTrigger(prev => prev + 1);
  }, []);

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">QuickDrop</h1>
          <p className="text-lg text-slate-500">Drop files or text, grab from anywhere</p>
        </header>

        {/* Upload and Text Input Section */}
        <div className="space-y-6 mb-8">
          {/* File Upload */}
          <section className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-700 mb-4">Upload Files</h2>
            <UploadZone onUploadComplete={handleFileUploadComplete} />
          </section>

          {/* Text Input */}
          <section className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-700 mb-4">Save Text</h2>
            <TextInput onSaveComplete={handleTextSaveComplete} />
          </section>
        </div>

        {/* Recent Items Section */}
        <section className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-slate-700 mb-6">Recent Items</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Files Column */}
            <div>
              <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-3">
                Files
              </h3>
              <FileList refreshTrigger={fileRefreshTrigger} />
            </div>

            {/* Text Column */}
            <div>
              <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-3">
                Text Snippets
              </h3>
              <TextList refreshTrigger={textRefreshTrigger} />
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center mt-8 text-sm text-slate-400">
          <p>QuickDrop - Simple file and text sharing on your network</p>
        </footer>
      </div>
    </div>
  );
}
