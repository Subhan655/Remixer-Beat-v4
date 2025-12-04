import React, { useState } from 'react';
import { RemixBeat } from '../types';
import { Sparkles, Edit2, Wand2, Check, X, Loader2 } from 'lucide-react';

interface RemixTabProps {
  remixBeats: RemixBeat[];
  onUpdateRemixBeats: (beats: RemixBeat[]) => void;
  onSelectOption: (beatId: string, optionId: string) => void;
  onEditOption: (beatId: string, optionId: string, newText: string) => void;
  onAIEditOption: (beatId: string, optionId: string, prompt: string) => Promise<void>;
}

export const RemixTab: React.FC<RemixTabProps> = ({
  remixBeats,
  onUpdateRemixBeats,
  onSelectOption,
  onEditOption,
  onAIEditOption
}) => {
  const [editingOption, setEditingOption] = useState<{ beatId: string; optionId: string } | null>(null);
  const [editText, setEditText] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  const handleStartEdit = (beatId: string, optionId: string) => {
    const beat = remixBeats.find(b => b.id === beatId);
    const option = beat?.options.find(o => o.id === optionId);
    if (option) {
      setEditingOption({ beatId, optionId });
      setEditText(option.text);
      setAiPrompt('');
    }
  };

  const handleSaveEdit = () => {
    if (editingOption) {
      onEditOption(editingOption.beatId, editingOption.optionId, editText);
      setEditingOption(null);
      setEditText('');
    }
  };

  const handleCancelEdit = () => {
    setEditingOption(null);
    setEditText('');
    setAiPrompt('');
  };

  const handleAIEdit = async () => {
    if (!editingOption || !aiPrompt.trim()) return;
    
    setIsGeneratingAI(true);
    try {
      await onAIEditOption(editingOption.beatId, editingOption.optionId, aiPrompt);
      setAiPrompt('');
      setEditingOption(null);
    } catch (error) {
      console.error('AI edit failed:', error);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  if (remixBeats.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-text-muted">
        <div className="w-20 h-20 rounded-full bg-surface flex items-center justify-center mb-4 ring-1 ring-border">
          <Sparkles size={32} className="opacity-30" />
        </div>
        <p className="text-sm font-medium">No remix beats available</p>
        <p className="text-xs mt-2 text-text-muted/60">Go to Text Editor and click "Remix Script" to generate variations</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {remixBeats.map((beat) => (
          <div key={beat.id} className="glass-card rounded-xl p-4">
            <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-4">Beat {remixBeats.indexOf(beat) + 1}</h3>
            
            {/* Horizontal scrolling options */}
            <div className="flex gap-4 overflow-x-auto pb-2 custom-scrollbar">
              {beat.options.map((option) => {
                const isSelected = beat.selectedOptionId === option.id;
                const isEditing = editingOption?.beatId === beat.id && editingOption?.optionId === option.id;
                
                return (
                  <div
                    key={option.id}
                    className={`
                      shrink-0 w-80 glass-card rounded-lg p-4 border-2 transition-all
                      ${isSelected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}
                    `}
                  >
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-text-muted uppercase">
                            {option.isOriginal ? 'Original' : 'Remix'}
                          </span>
                          <div className="flex gap-1">
                            <button
                              onClick={handleSaveEdit}
                              className="p-1 hover:bg-emerald-500/20 text-emerald-400 rounded transition"
                              title="Save"
                            >
                              <Check size={14} />
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="p-1 hover:bg-red-500/20 text-red-400 rounded transition"
                              title="Cancel"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        </div>
                        
                        <textarea
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="w-full h-24 glass-input rounded-lg p-2 text-xs text-text-main resize-none"
                          placeholder="Edit script..."
                        />
                        
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={aiPrompt}
                            onChange={(e) => setAiPrompt(e.target.value)}
                            placeholder="Or use AI to edit (e.g., 'make it more engaging')..."
                            className="w-full glass-input rounded-lg px-2 py-1.5 text-xs text-text-main"
                          />
                          <button
                            onClick={handleAIEdit}
                            disabled={!aiPrompt.trim() || isGeneratingAI}
                            className="w-full flex items-center justify-center gap-2 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-lg text-[10px] font-bold uppercase transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isGeneratingAI ? (
                              <>
                                <Loader2 size={12} className="animate-spin" />
                                Generating...
                              </>
                            ) : (
                              <>
                                <Wand2 size={12} />
                                Apply AI Edit
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-bold text-text-muted uppercase">
                            {option.isOriginal ? 'Original' : 'Remix'}
                          </span>
                          <div className="flex gap-1">
                            <button
                              onClick={() => handleStartEdit(beat.id, option.id)}
                              className="p-1 hover:bg-text-main/10 text-text-muted hover:text-text-main rounded transition"
                              title="Edit"
                            >
                              <Edit2 size={12} />
                            </button>
                            <button
                              onClick={() => onSelectOption(beat.id, option.id)}
                              className={`
                                p-1 rounded transition
                                ${isSelected 
                                  ? 'bg-primary text-white' 
                                  : 'hover:bg-text-main/10 text-text-muted hover:text-text-main'
                                }
                              `}
                              title="Select"
                            >
                              <Check size={12} />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-text-main leading-relaxed">{option.text}</p>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
