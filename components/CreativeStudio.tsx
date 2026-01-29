import React, { useState } from 'react';
import { Loader2, Sparkles, Video, Image as ImageIcon, Wand2, ArrowLeft } from 'lucide-react';
import { generateMascot, editMascot, generateMascotVideo } from '../services/geminiService';
import { ImageConfig } from '../types';

interface CreativeStudioProps {
  onBack: () => void;
}

export const CreativeStudio: React.FC<CreativeStudioProps> = ({ onBack }) => {
  const [prompt, setPrompt] = useState('');
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [aspectRatio, setAspectRatio] = useState<ImageConfig['aspectRatio']>('1:1');

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    setStatus('Creando tu mascota mágica (Gemini 3 Pro)...');
    setActiveVideo(null); // Clear previous video
    try {
      const img = await generateMascot(prompt, { aspectRatio });
      setActiveImage(img);
    } catch (e) {
      alert('Error al generar la imagen. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
      setStatus('');
    }
  };

  const handleEdit = async () => {
    if (!prompt || !activeImage) return;
    setLoading(true);
    setStatus('Transformando tu mascota (Gemini 2.5 Flash)...');
    try {
      const img = await editMascot(activeImage, prompt);
      setActiveImage(img);
    } catch (e) {
        alert('Error al editar la imagen.');
    } finally {
      setLoading(false);
      setStatus('');
    }
  };

  const handleAnimate = async () => {
    if (!activeImage) return;
    setLoading(true);
    setStatus('¡Luces, cámara, acción! Creando video con Veo...');
    try {
      const vid = await generateMascotVideo(activeImage, { aspectRatio: '16:9' });
      setActiveVideo(vid);
    } catch (e) {
      alert('Error al crear el video. Asegúrate de seleccionar una llave API pagada.');
    } finally {
      setLoading(false);
      setStatus('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl shadow-2xl p-6 overflow-y-auto">
      <div className="flex items-center mb-6">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full mr-4">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <h2 className="text-2xl font-bold text-purple-600 flex items-center gap-2">
          <Sparkles className="w-6 h-6" />
          Estudio Creativo
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Controls */}
        <div className="space-y-6">
          <div className="bg-purple-50 p-4 rounded-2xl border-2 border-purple-100">
            <label className="block text-sm font-semibold text-purple-800 mb-2">
              1. Describe tu personaje o cambios
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full p-3 rounded-xl border border-purple-200 focus:ring-2 focus:ring-purple-400 focus:border-transparent outline-none resize-none h-24"
              placeholder="Ej: Un robot azul comiendo pizza..."
            />
          </div>

          <div className="bg-blue-50 p-4 rounded-2xl border-2 border-blue-100">
             <label className="block text-sm font-semibold text-blue-800 mb-2">
              2. Formato de Imagen
            </label>
            <div className="flex flex-wrap gap-2">
                {(['1:1', '3:4', '4:3', '16:9'] as const).map((ratio) => (
                    <button
                        key={ratio}
                        onClick={() => setAspectRatio(ratio)}
                        className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                            aspectRatio === ratio 
                            ? 'bg-blue-500 text-white' 
                            : 'bg-white text-blue-600 border border-blue-200 hover:bg-blue-50'
                        }`}
                    >
                        {ratio}
                    </button>
                ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={handleGenerate}
              disabled={loading || !prompt}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white p-4 rounded-xl font-bold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:transform-none"
            >
              {loading ? <Loader2 className="animate-spin" /> : <ImageIcon />}
              Generar Nueva Mascota
            </button>

            <button
              onClick={handleEdit}
              disabled={loading || !prompt || !activeImage}
              className="flex items-center justify-center gap-2 bg-white text-purple-600 border-2 border-purple-200 p-4 rounded-xl font-bold hover:bg-purple-50 transition-all disabled:opacity-50"
            >
              <Wand2 />
              Editar Mascota Actual
            </button>

            <button
              onClick={handleAnimate}
              disabled={loading || !activeImage}
              className="flex items-center justify-center gap-2 bg-indigo-600 text-white p-4 rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition-all disabled:opacity-50"
            >
               <Video />
               Animar con Veo
            </button>
          </div>
          
          {loading && (
             <div className="text-center text-sm text-gray-500 animate-pulse font-medium">
                {status}
             </div>
          )}
        </div>

        {/* Display Area */}
        <div className="flex flex-col items-center justify-center bg-gray-100 rounded-3xl border-4 border-dashed border-gray-300 min-h-[400px] relative overflow-hidden">
          {!activeImage && !loading && (
            <div className="text-center text-gray-400 p-8">
              <Sparkles className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Tu creación aparecerá aquí</p>
            </div>
          )}

          {activeImage && !activeVideo && (
            <img 
                src={activeImage} 
                alt="Generated Art" 
                className="w-full h-full object-contain p-4"
            />
          )}

          {activeVideo && (
            <div className="relative w-full h-full bg-black">
                <video 
                    src={activeVideo} 
                    controls 
                    autoPlay 
                    loop 
                    className="w-full h-full object-contain"
                />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};