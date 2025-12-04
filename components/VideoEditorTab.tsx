import React, { useRef, useState } from 'react';
import { VideoComposer } from './VideoComposer';
import { Timeline } from './Timeline';
import { Beat, LayoutMode, StyleSettings, VideoComment } from '../types';

interface VideoEditorTabProps {
  aRollVideoUrl?: string;
  beats: Beat[];
  layoutMode: LayoutMode;
  styleSettings: StyleSettings;
  videoComments: VideoComment[];
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  isAnalyzing: boolean;
  onTogglePlay: () => void;
  onTimeUpdate: (time: number) => void;
  onDurationChange: (duration: number) => void;
  onEnded: () => void;
  onSeek: (time: number) => void;
  onScrubStart: () => void;
  onScrubEnd: () => void;
  onAddComment: (timestamp: number, text: string) => void;
  onDeleteComment: (id: string) => void;
  onReplyComment: (commentId: string, text: string) => void;
  onResolveComment: (id: string) => void;
  onUpdateBeat: (beatId: string, updates: Partial<Beat>) => void;
  onRegenerateImage: (beat: Beat) => void;
  onUploadImage: (beatId: string, file: File) => void;
  onSplitBeat: (beatId: string, startIdx: number, endIdx: number) => void;
  onMergeBeats: (beatIds: string[]) => void;
  onGenerateImage: (beatId: string, prompt: string) => void;
  onSelectImage: (beatId: string, imageUrl: string) => void;
  onUpdateStyleSettings: (settings: Partial<StyleSettings>) => void;
  onBulkGenerate: () => void;
  onLayoutModeChange: (mode: LayoutMode) => void;
  onExportVideo: () => void;
  isExporting: boolean;
  exportProgress: number;
}

export const VideoEditorTab: React.FC<VideoEditorTabProps> = ({
  aRollVideoUrl,
  beats,
  layoutMode,
  styleSettings,
  videoComments,
  currentTime,
  duration,
  isPlaying,
  isAnalyzing,
  onTogglePlay,
  onTimeUpdate,
  onDurationChange,
  onEnded,
  onSeek,
  onScrubStart,
  onScrubEnd,
  onAddComment,
  onDeleteComment,
  onReplyComment,
  onResolveComment,
  onUpdateBeat,
  onRegenerateImage,
  onUploadImage,
  onSplitBeat,
  onMergeBeats,
  onGenerateImage,
  onSelectImage,
  onUpdateStyleSettings,
  onBulkGenerate,
  onLayoutModeChange,
  onExportVideo,
  isExporting,
  exportProgress
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  return (
    <div className="flex-1 flex overflow-hidden h-full">
      {/* Preview Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-background/80 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none" />
        
        {/* Preview Header */}
        <div className="h-12 border-b border-border flex items-center justify-between px-4 z-10 shrink-0">
          <div className="flex items-center gap-2 text-xs font-medium text-text-muted">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]"></div>
            REC VIEW
          </div>
          <div className="flex bg-surface rounded-lg p-0.5 border border-border">
            <button 
              onClick={() => onLayoutModeChange(LayoutMode.PORTRAIT)}
              className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${
                layoutMode === LayoutMode.PORTRAIT 
                  ? 'bg-text-main text-background shadow-sm' 
                  : 'text-text-muted hover:text-text-main'
              }`}
            >
              9:16
            </button>
            <button 
              onClick={() => onLayoutModeChange(LayoutMode.LANDSCAPE)}
              className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${
                layoutMode === LayoutMode.LANDSCAPE 
                  ? 'bg-text-main text-background shadow-sm' 
                  : 'text-text-muted hover:text-text-main'
              }`}
            >
              16:9
            </button>
          </div>
        </div>

        {/* Video Container */}
        <div className="flex-1 flex items-center justify-center p-4 min-h-0 overflow-hidden relative">
          {aRollVideoUrl ? (
            <VideoComposer 
              ref={videoRef}
              aRollUrl={aRollVideoUrl}
              beats={beats}
              layoutMode={layoutMode}
              currentTime={currentTime}
              duration={duration}
              isPlaying={isPlaying}
              videoComments={videoComments}
              onTogglePlay={onTogglePlay}
              onTimeUpdate={onTimeUpdate}
              onDurationChange={onDurationChange}
              onEnded={onEnded}
              onSeek={onSeek}
              onScrubStart={onScrubStart}
              onScrubEnd={onScrubEnd}
              onAddComment={onAddComment}
              onDeleteComment={onDeleteComment}
              onReplyComment={onReplyComment}
              onResolveComment={onResolveComment}
            />
          ) : (
            <div className="aspect-[9/16] h-[60vh] bg-surface/50 flex flex-col items-center justify-center text-text-muted gap-4 border border-border rounded-lg shadow-2xl">
              <div className="w-20 h-20 rounded-full border border-border bg-surface flex items-center justify-center animate-pulse-slow">
                <Video size={32} className="opacity-20" />
              </div>
              <p className="text-xs font-medium tracking-wide">NO SIGNAL</p>
            </div>
          )}
        </div>
      </div>

      {/* Timeline Sidebar */}
      <aside className="w-[320px] shrink-0 h-full border-l border-border bg-background/50 backdrop-blur-md flex flex-col">
        <Timeline 
          beats={beats}
          currentTime={currentTime}
          onSeek={onSeek}
          onUpdateBeat={onUpdateBeat}
          onRegenerateImage={onRegenerateImage}
          onUploadImage={onUploadImage}
          onSplitBeat={onSplitBeat}
          onMergeBeats={onMergeBeats}
          onGenerateImage={onGenerateImage}
          onSelectImage={onSelectImage}
          styleSettings={styleSettings}
          onUpdateStyleSettings={onUpdateStyleSettings}
          onBulkGenerate={onBulkGenerate}
          isAnalyzing={isAnalyzing}
        />
      </aside>

      {/* Export Overlay */}
      {isExporting && (
        <div className="fixed inset-0 z-[100] bg-black/80 flex flex-col items-center justify-center gap-6 backdrop-blur-xl animate-fade-in">
          <div className="relative">
            <Loader2 size={64} className="text-primary animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-16 h-16 bg-primary/20 rounded-full blur-2xl animate-pulse"></div>
            </div>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="text-2xl font-bold text-white tracking-tight">Rendering Video</div>
            <div className="text-sm text-gray-400 font-medium">Please wait while we compose your masterpiece</div>
          </div>
          <div className="w-96 h-1.5 bg-white/10 rounded-full overflow-hidden border border-white/5">
            <div 
              className="h-full bg-gradient-to-r from-primary via-secondary to-primary bg-[length:200%_100%] animate-[shimmer_2s_linear_infinite]"
              style={{ width: `${exportProgress}%` }}
            />
          </div>
          <div className="text-xs text-gray-500 font-mono tracking-widest">{exportProgress}%</div>
        </div>
      )}
    </div>
  );
};
