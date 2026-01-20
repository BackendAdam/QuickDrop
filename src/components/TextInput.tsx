'use client';

import { useState } from 'react';

interface TextInputProps {
  onSaveComplete: () => void;
}

export default function TextInput({ onSaveComplete }: TextInputProps) {
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!content.trim()) return;

    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch('/api/text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content.trim() }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save text');
      }

      setContent('');
      onSaveComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save text');
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSave();
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Paste or type text here..."
          className="w-full min-h-[120px] p-4 border border-slate-300 rounded-xl resize-y
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     text-slate-700 placeholder-slate-400"
          disabled={isSaving}
        />
        <div className="absolute bottom-3 right-3 text-xs text-slate-400">
          {content.length.toLocaleString()} characters
        </div>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 text-sm px-3 py-2 rounded-lg">
          {error}
        </div>
      )}

      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-400">
          Ctrl+Enter to save
        </p>
        <button
          onClick={handleSave}
          disabled={!content.trim() || isSaving}
          className="px-6 py-2.5 bg-blue-500 text-white font-medium rounded-lg
                     hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed
                     transition-colors flex items-center gap-2"
        >
          {isSaving ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Saving...
            </>
          ) : (
            'Save Text'
          )}
        </button>
      </div>
    </div>
  );
}
