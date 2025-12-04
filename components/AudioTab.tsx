import React, { useState } from 'react';
import { Mic, Upload, Merge, Play, Loader2, Wand2, Video, User, Settings, CheckCircle, X } from 'lucide-react';
import { AudioPlayer } from './AudioPlayer';
import { AudioClip, LayoutMode } from '../types';
import { generateSpeech } from '../services/geminiService';
import { mergeAudioClips } from '../utils/audioUtils';

interface AudioTabProps {
  selectedScriptTexts: string[];
  audioClips: AudioClip[];
  selectedAudioIds: string[];
  onAudioClipsChange: (clips: AudioClip[]) => void;
  onSelectedAudioIdsChange: (ids: string[]) => void;
  onMergedAudioReady: (audioUrl: string) => void;
  onARollVideoReady: (config: { avatarImage?: string; layoutMode: LayoutMode; resolution: '720p' | '1080p' }) => void;
}

export const AudioTab: React.FC<AudioTabProps> = ({
  selectedScriptTexts,
  audioClips,
  selectedAudioIds,
  onAudioClipsChange,
  onSelectedAudioIdsChange,
  onMergedAudioReady,
  onARollVideoReady
}) => {
  const [isGenerating, setIsGenerating] = useState<Record<string, boolean>>({});
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [isMerging, setIsMerging] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [mergedAudioUrl, setMergedAudioUrl] = useState<string | null>(null);
  const [avatarImage, setAvatarImage] = useState<string | undefined>(undefined);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(LayoutMode.PORTRAIT);
  const [resolution, setResolution] = useState<'720p' | '1080p'>('720p');

  const handleGenerateAudio = async (text: string, index: number) => {
    if (!text.trim()) return;
    
    setIsGenerating(prev => ({ ...prev, [index]: true }));
    try {
      const wavBlob = await generateSpeech(text);
      const url = URL.createObjectURL(wavBlob);
      const newClip: AudioClip = {
        id: `audio-${Date.now()}-${index}`,
        text: text.substring(0, 50) + (text.length > 50 ? "..." : ""),
        audioUrl: url,
        duration: 0,
        createdAt: Date.now()
      };
      onAudioClipsChange([...audioClips, newClip]);
      onSelectedAudioIdsChange([...selectedAudioIds, newClip.id]);
    } catch (error: any) {
      console.error('Audio generation failed:', error);
    } finally {
      setIsGenerating(prev => ({ ...prev, [index]: false }));
    }
  };

  const handleGenerateAll = async () => {
    setIsGeneratingAll(true);
    try {
      for (let i = 0; i < selectedScriptTexts.length; i++) {
        await handleGenerateAudio(selectedScriptTexts[i], i);
        // Small delay between generations
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    } finally {
      setIsGeneratingAll(false);
    }
  };

  const handleMerge = async () => {
    if (selectedAudioIds.length < 2) return;
    
    setIsMerging(true);
    try {
      const selectedClips = audioClips.filter(c => selectedAudioIds.includes(c.id));
      selectedClips.sort((a, b) => a.createdAt - b.createdAt);
      
      const blob = await mergeAudioClips(selectedClips.map(c => c.audioUrl));
      const url = URL.createObjectURL(blob);
      setMergedAudioUrl(url);
      onMergedAudioReady(url);
    } catch (error: any) {
      console.error('Merge failed:', error);
    } finally {
      setIsMerging(false);
    }
  };

  const handleUploadAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      const newClip: AudioClip = {
        id: `audio-upload-${Date.now()}`,
        text: file.name,
        audioUrl: url,
        duration: 0,
        createdAt: Date.now()
      };
      onAudioClipsChange([...audioClips, newClip]);
      onSelectedAudioIdsChange([...selectedAudioIds, newClip.id]);
    }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarImage(reader.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleGenerateARoll = async () => {
    if (!mergedAudioUrl) {
      alert('Please merge audio first');
      return;
    }
    
    setIsGeneratingVideo(true);
    try {
      onARollVideoReady({
        avatarImage,
        layoutMode,
        resolution
      });
    } catch (error: any) {
      console.error('Video generation failed:', error);
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full">
      {/* Script Options Section */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-text-main">Selected Script Options</h2>
            <div className="flex gap-2">
              <button
                onClick={handleGenerateAll}
                disabled={isGeneratingAll || selectedScriptTexts.length === 0}
                className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/80 text-white rounded-lg text-xs font-bold uppercase transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGeneratingAll ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Generating All...
                  </>
                ) : (
                  <>
                    <Mic size={14} />
                    Generate All Audio
                  </>
                )}
              </button>
              {selectedAudioIds.length >= 2 && (
                <button
                  onClick={handleMerge}
                  disabled={isMerging}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold uppercase transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isMerging ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Merging...
                    </>
                  ) : (
                    <>
                      <Merge size={14} />
                      Merge Audio
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {selectedScriptTexts.length === 0 ? (
            <div className="text-center py-12 text-text-muted">
              <p className="text-sm">No script options selected</p>
              <p className="text-xs mt-2">Go to Remix tab to select script options</p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedScriptTexts.map((text, index) => {
                const clip = audioClips.find(c => c.id.startsWith(`audio-${index}`) || c.text === text.substring(0, 50));
                const isGeneratingThis = isGenerating[index];
                
                return (
                  <div key={index} className="glass-card rounded-lg p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="text-sm text-text-main mb-2">{text}</p>
                        {clip && (
                          <AudioPlayer
                            src={clip.audioUrl}
                            label="Generated Audio"
                            onDelete={() => {
                              onAudioClipsChange(audioClips.filter(c => c.id !== clip.id));
                              onSelectedAudioIdsChange(selectedAudioIds.filter(id => id !== clip.id));
                            }}
                          />
                        )}
                      </div>
                      <button
                        onClick={() => handleGenerateAudio(text, index)}
                        disabled={isGeneratingThis || !!clip}
                        className="shrink-0 flex items-center gap-2 px-3 py-2 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-lg text-xs font-bold uppercase transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isGeneratingThis ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Mic size={14} />
                        )}
                        {clip ? 'Generated' : 'Generate'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Upload Audio Option */}
          <div className="mt-6 glass-card rounded-lg p-4">
            <label className="flex items-center gap-2 text-sm font-medium text-text-main mb-2">
              <Upload size={14} />
              Upload Audio from Computer
            </label>
            <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 transition">
              <Upload size={16} className="text-text-muted" />
              <span className="text-xs text-text-muted">Click to upload audio file</span>
              <input type="file" accept="audio/*" onChange={handleUploadAudio} className="hidden" />
            </label>
          </div>
        </div>
      </div>

      {/* A-Roll Video Generation Section */}
      <div className="border-t border-border bg-surface/50 p-6">
        <div className="max-w-4xl mx-auto space-y-4">
          <h3 className="text-sm font-bold text-text-main flex items-center gap-2">
            <Video size={16} />
            Generate A-Roll Video
          </h3>

          {mergedAudioUrl && (
            <div className="glass-card rounded-lg p-4 mb-4">
              <div className="flex items-center gap-2 text-emerald-400 mb-2">
                <CheckCircle size={14} />
                <span className="text-xs font-bold">Merged Audio Ready</span>
              </div>
              <AudioPlayer src={mergedAudioUrl} label="Merged Audio" onDelete={() => {}} />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            {/* Avatar Upload */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-text-muted uppercase flex items-center gap-2">
                <User size={12} />
                Avatar Image
              </label>
              {avatarImage ? (
                <div className="relative">
                  <img src={avatarImage} alt="Avatar" className="w-full h-32 object-cover rounded-lg border border-border" />
                  <button
                    onClick={() => setAvatarImage(undefined)}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full"
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2 px-4 py-8 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 transition">
                  <Upload size={16} className="text-text-muted" />
                  <span className="text-xs text-text-muted">Upload Avatar</span>
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                </label>
              )}
            </div>

            {/* Settings */}
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-text-muted uppercase flex items-center gap-2 mb-2">
                  <Settings size={12} />
                  Layout
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setLayoutMode(LayoutMode.PORTRAIT)}
                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold transition ${
                      layoutMode === LayoutMode.PORTRAIT
                        ? 'bg-primary text-white'
                        : 'bg-surface border border-border text-text-muted hover:text-text-main'
                    }`}
                  >
                    9:16 Portrait
                  </button>
                  <button
                    onClick={() => setLayoutMode(LayoutMode.LANDSCAPE)}
                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold transition ${
                      layoutMode === LayoutMode.LANDSCAPE
                        ? 'bg-primary text-white'
                        : 'bg-surface border border-border text-text-muted hover:text-text-main'
                    }`}
                  >
                    16:9 Landscape
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-text-muted uppercase flex items-center gap-2 mb-2">
                  <Settings size={12} />
                  Resolution
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setResolution('720p')}
                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold transition ${
                      resolution === '720p'
                        ? 'bg-primary text-white'
                        : 'bg-surface border border-border text-text-muted hover:text-text-main'
                    }`}
                  >
                    720p
                  </button>
                  <button
                    onClick={() => setResolution('1080p')}
                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold transition ${
                      resolution === '1080p'
                        ? 'bg-primary text-white'
                        : 'bg-surface border border-border text-text-muted hover:text-text-main'
                    }`}
                  >
                    1080p
                  </button>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleGenerateARoll}
            disabled={!mergedAudioUrl || isGeneratingVideo}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-primary to-secondary hover:from-primary/80 hover:to-secondary/80 text-white rounded-lg text-xs font-bold uppercase transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
          >
            {isGeneratingVideo ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Generating Video...
              </>
            ) : (
              <>
                <Wand2 size={16} />
                Generate A-Roll Video
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
