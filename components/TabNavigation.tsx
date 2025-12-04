import React from 'react';
import { FileText, Sparkles, FileAudio, Video } from 'lucide-react';

export enum Tab {
  TEXT_EDITOR = 'text-editor',
  REMIX = 'remix',
  AUDIO = 'audio',
  VIDEO_EDITOR = 'video-editor'
}

interface TabNavigationProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export const TabNavigation: React.FC<TabNavigationProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: Tab.TEXT_EDITOR, label: 'Text Editor', icon: FileText },
    { id: Tab.REMIX, label: 'Remix', icon: Sparkles },
    { id: Tab.AUDIO, label: 'Audio', icon: FileAudio },
    { id: Tab.VIDEO_EDITOR, label: 'Video Editor', icon: Video }
  ];

  return (
    <div className="flex items-center gap-1 border-b border-border bg-background/50">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`
              flex items-center gap-2 px-4 py-2.5 text-xs font-semibold transition-all relative
              ${isActive 
                ? 'text-primary border-b-2 border-primary' 
                : 'text-text-muted hover:text-text-main'
              }
            `}
          >
            <Icon size={14} />
            <span>{tab.label}</span>
            {isActive && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
        );
      })}
    </div>
  );
};
