import { useState } from 'react';
import { QueryClient, QueryClientProvider } from 'react-query';
import UploadArea from './components/UploadArea';
import EditorPanel from './components/EditorPanel';
import PreviewCanvas from './components/PreviewCanvas';

const queryClient = new QueryClient();

function App() {
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [editorOptions, setEditorOptions] = useState({
    zoom: 1,
    background: null,
    textOverlay: '',
    textPosition: 'bottom',
    textSize: 32,
    frame: null,
    effects: []
  });

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          {/* Header */}
          <div className="text-center mb-12 animate-fadeIn">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-3">
              ✨ SupaShot
            </h1>
            <p className="text-gray-600 text-lg">
              Beautify your screenshots and screen recordings with stunning effects
            </p>
          </div>
          
          {!selectedAsset ? (
            <div className="animate-fadeIn">
              <UploadArea onAssetSelect={setSelectedAsset} />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
              <div className="lg:col-span-8">
                <PreviewCanvas 
                  asset={selectedAsset}
                  options={editorOptions}
                />
              </div>
              <div className="lg:col-span-4">
                <EditorPanel
                  options={editorOptions}
                  onChange={setEditorOptions}
                  assetId={selectedAsset?.id}
                  onReset={() => setSelectedAsset(null)}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </QueryClientProvider>
  );
}

export default App;