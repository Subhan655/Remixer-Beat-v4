import React, { useRef } from 'react';
import { ScriptEditor, ScriptEditorRef } from './ScriptEditor';
import { AIEditorPanel } from './AIEditorPanel';
import { ScriptBlock, ChatSession } from '../types';

interface TextEditorTabProps {
  scriptBlocks: ScriptBlock[];
  onScriptChange: (blocks: ScriptBlock[]) => void;
  onGenerateSpeech: (text?: string) => void;
  isGeneratingTTS: boolean;
  selectedScriptText: string;
  onSelectionChange: (text: string) => void;
  chatSessions: ChatSession[];
  currentChatSessionId: string | null;
  onNewSession: () => void;
  onSwitchSession: (id: string) => void;
  onUpdateSession: (session: ChatSession) => void;
  onDeleteSession: (id: string) => void;
  onAIInsert: (text: string) => void;
  onAIReplace: (text: string) => void;
  onRemixScript: () => void;
  isRemixing: boolean;
}

export const TextEditorTab: React.FC<TextEditorTabProps> = ({
  scriptBlocks,
  onScriptChange,
  onGenerateSpeech,
  isGeneratingTTS,
  selectedScriptText,
  onSelectionChange,
  chatSessions,
  currentChatSessionId,
  onNewSession,
  onSwitchSession,
  onUpdateSession,
  onDeleteSession,
  onAIInsert,
  onAIReplace,
  onRemixScript,
  isRemixing
}) => {
  const scriptEditorRef = useRef<ScriptEditorRef>(null);
  const [isAiPanelOpen, setIsAiPanelOpen] = React.useState(false);

  const getFullScriptText = () => {
    return scriptBlocks.map(b => b.content.replace(/<[^>]*>?/gm, '')).join('\n');
  };

  return (
    <div className="flex-1 flex overflow-hidden h-full">
      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="p-4 border-b border-border bg-surface/10">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-text-main">Script Editor</h2>
            <button
              onClick={onRemixScript}
              disabled={isRemixing || scriptBlocks.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-secondary hover:from-primary/80 hover:to-secondary/80 text-white rounded-lg text-xs font-bold uppercase tracking-wide transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
            >
              {isRemixing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Remixing...
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  Remix Script
                </>
              )}
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-hidden p-4">
          <div className="h-full">
            <ScriptEditor
              ref={scriptEditorRef}
              blocks={scriptBlocks}
              onChange={onScriptChange}
              onGenerateSpeech={onGenerateSpeech}
              isGeneratingTTS={isGeneratingTTS}
              onSelectionChange={onSelectionChange}
            />
          </div>
        </div>
      </div>

      {/* AI Editor Panel */}
      <aside className={`${isAiPanelOpen ? 'w-[360px]' : 'w-[50px]'} shrink-0 h-full border-l border-border bg-[#09090b] transition-[width] duration-300 ease-in-out`}>
        <AIEditorPanel
          sessions={chatSessions}
          currentSessionId={currentChatSessionId}
          onNewSession={onNewSession}
          onSwitchSession={onSwitchSession}
          onUpdateSession={onUpdateSession}
          onDeleteSession={onDeleteSession}
          selectedContext={selectedScriptText}
          onInsert={onAIInsert}
          onReplace={onAIReplace}
          isCollapsed={!isAiPanelOpen}
          onToggle={() => setIsAiPanelOpen(!isAiPanelOpen)}
        />
      </aside>
    </div>
  );
};
