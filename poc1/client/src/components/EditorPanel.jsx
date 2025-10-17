import { useState } from 'react';
import { useMutation } from 'react-query';
import { processAsset, downloadAsset } from '../api';

const EditorPanel = ({ options, onChange, assetId, onReset }) => {
  const [processingStatus, setProcessingStatus] = useState(null);
  const [downloadUrl, setDownloadUrl] = useState(null);

  const process = useMutation(
    () => processAsset(assetId, options),
    {
      onSuccess: (data) => {
        setProcessingStatus('queued');
        // Start polling for completion
        pollForCompletion(data.assetId);
      },
      onError: (error) => {
        setProcessingStatus('failed');
        console.error('Export error:', error);
      }
    }
  );

  const pollForCompletion = async (assetId) => {
    const checkStatus = async () => {
      try {
        const response = await fetch(`/api/status/${assetId}`);
        const data = await response.json();
        
        setProcessingStatus(data.status);
        
        if (data.status === 'done') {
          setDownloadUrl(`/api/download/${assetId}`);
        } else if (data.status === 'processing' || data.status === 'queued') {
          setTimeout(checkStatus, 1000); // Poll every second
        }
      } catch (error) {
        console.error('Status check error:', error);
        setProcessingStatus('failed');
      }
    };
    
    checkStatus();
  };

  const handleExport = async () => {
    setProcessingStatus(null);
    setDownloadUrl(null);
    await process.mutateAsync();
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 space-y-6 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-800">✨ Customize</h3>
        <button
          onClick={onReset}
          className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          ← Back
        </button>
      </div>
      
      {/* Zoom control */}
      <div className="space-y-2">
        <label className="flex items-center justify-between text-sm font-semibold text-gray-700">
          <span>🔍 Zoom</span>
          <span className="text-indigo-600">{options.zoom.toFixed(1)}x</span>
        </label>
        <input
          type="range"
          min="1"
          max="2"
          step="0.1"
          value={options.zoom}
          onChange={(e) => onChange({ ...options, zoom: parseFloat(e.target.value) })}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
        />
      </div>

      {/* Background options */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">
          🎨 Background
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onChange({ ...options, background: null })}
            className={`p-3 rounded-lg border-2 transition-all ${
              !options.background
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-center">
              <div className="text-2xl mb-1">🚫</div>
              <div className="text-xs">None</div>
            </div>
          </button>
          <button
            onClick={() => onChange({ ...options, background: 'blur' })}
            className={`p-3 rounded-lg border-2 transition-all ${
              options.background === 'blur'
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-center">
              <div className="text-2xl mb-1">🌫️</div>
              <div className="text-xs">Blur</div>
            </div>
          </button>
          <button
            onClick={() => onChange({ ...options, background: '#000000' })}
            className={`p-3 rounded-lg border-2 transition-all ${
              options.background === '#000000'
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-center">
              <div className="w-8 h-8 bg-black rounded mx-auto mb-1"></div>
              <div className="text-xs">Black</div>
            </div>
          </button>
          <button
            onClick={() => onChange({ ...options, background: '#FFFFFF' })}
            className={`p-3 rounded-lg border-2 transition-all ${
              options.background === '#FFFFFF'
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-center">
              <div className="w-8 h-8 bg-white border border-gray-300 rounded mx-auto mb-1"></div>
              <div className="text-xs">White</div>
            </div>
          </button>
        </div>
      </div>

      {/* Text overlay */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">
          💬 Text Overlay
        </label>
        <input
          type="text"
          value={options.textOverlay}
          onChange={(e) => onChange({ ...options, textOverlay: e.target.value })}
          placeholder="Add a caption or title..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
        />
        
        {options.textOverlay && (
          <>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <button
                onClick={() => onChange({ ...options, textPosition: 'top' })}
                className={`p-2 rounded-lg border-2 transition-all text-xs ${
                  options.textPosition === 'top'
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                Top
              </button>
              <button
                onClick={() => onChange({ ...options, textPosition: 'center' })}
                className={`p-2 rounded-lg border-2 transition-all text-xs ${
                  options.textPosition === 'center'
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                Center
              </button>
              <button
                onClick={() => onChange({ ...options, textPosition: 'bottom' })}
                className={`p-2 rounded-lg border-2 transition-all text-xs ${
                  options.textPosition === 'bottom'
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                Bottom
              </button>
            </div>
            
            <div>
              <label className="flex items-center justify-between text-xs text-gray-600 mb-1">
                <span>Font Size</span>
                <span className="text-indigo-600 font-medium">{options.textSize}px</span>
              </label>
              <input
                type="range"
                min="16"
                max="64"
                step="2"
                value={options.textSize}
                onChange={(e) => onChange({ ...options, textSize: parseInt(e.target.value) })}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
          </>
        )}
      </div>

      {/* Frame selection */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">
          🖼️ Frame Style
        </label>
        <select
          value={options.frame || ''}
          onChange={(e) => onChange({ ...options, frame: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
        >
          <option value="">None</option>
          <option value="macbook">💻 MacBook Pro</option>
          <option value="phone">📱 iPhone</option>
          <option value="rounded">⬜ Rounded</option>
        </select>
      </div>

      {/* Effects */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          ✨ Effects
        </label>
        <div className="space-y-2">
          <label className="flex items-center p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
            <input
              type="checkbox"
              checked={options.effects.includes('shadow')}
              onChange={(e) => {
                const effects = e.target.checked
                  ? [...options.effects, 'shadow']
                  : options.effects.filter(effect => effect !== 'shadow');
                onChange({ ...options, effects });
              }}
              className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
            />
            <span className="ml-3 text-sm font-medium">🌓 Drop Shadow</span>
          </label>
          <label className="flex items-center p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
            <input
              type="checkbox"
              checked={options.effects.includes('glow')}
              onChange={(e) => {
                const effects = e.target.checked
                  ? [...options.effects, 'glow']
                  : options.effects.filter(effect => effect !== 'glow');
                onChange({ ...options, effects });
              }}
              className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
            />
            <span className="ml-3 text-sm font-medium">✨ Glow Effect</span>
          </label>
        </div>
      </div>

      {/* Export button */}
      {downloadUrl ? (
        <a
          href={downloadUrl}
          download
          className="w-full py-3 px-6 rounded-lg text-white font-semibold text-lg transition-all transform bg-green-600 hover:bg-green-700 hover:scale-105 shadow-lg hover:shadow-xl text-center block"
        >
          ⬇️ Download Result
        </a>
      ) : (
        <button
          onClick={handleExport}
          disabled={process.isLoading || processingStatus === 'processing' || processingStatus === 'queued'}
          className={`w-full py-3 px-6 rounded-lg text-white font-semibold text-lg transition-all transform ${
            process.isLoading || processingStatus === 'processing' || processingStatus === 'queued'
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 hover:scale-105 shadow-lg hover:shadow-xl'
          }`}
        >
          {processingStatus === 'queued' || processingStatus === 'processing' ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {processingStatus === 'queued' ? 'Queued...' : 'Processing...'}
            </span>
          ) : processingStatus === 'failed' ? (
            '❌ Export Failed - Retry'
          ) : (
            '🚀 Export Beautified Media'
          )}
        </button>
      )}
    </div>
  );
};

export default EditorPanel;