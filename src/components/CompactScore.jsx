import React from 'react';
import { Maximize2, List, X } from 'lucide-react';

export default function CompactScore({ data, onExpand, onSwitchMatch, onClose }) {
  if (!data) return <div className="compact-view">Loading...</div>;

  return (
    <div className="compact-view">
      <div>
        <div className="score-main">
          <span className="team-name">{data.battingTeam}</span> 
          {data.score} <span className="overs">({data.overs})</span>
        </div>
        <div className="score-sub">{data.status}</div>
      </div>
      <div className="controls">
        <button className="icon-btn" onClick={onSwitchMatch} title="Switch Match">
          <List size={14} />
        </button>
        <button className="icon-btn" onClick={onExpand} title="Expand">
          <Maximize2 size={14} />
        </button>
        <button className="icon-btn close-btn" onClick={onClose} title="Close Widget">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
