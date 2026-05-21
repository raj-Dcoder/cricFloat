import React from 'react';
import { X } from 'lucide-react';

export default function MatchSelector({ matches, onSelect, onCancel }) {
  return (
    <div className="match-selector-view">
      <div className="selector-header">
        <span style={{fontWeight: 600, fontSize: '13px'}}>Select Match</span>
        <button className="expand-btn clickable" onClick={onCancel} style={{width: 24, height: 24}}>
          <X size={14} />
        </button>
      </div>
      <div className="match-list">
        {matches.map(m => (
          <div key={m.id} className="match-item clickable" onClick={() => onSelect(m.id)}>
            <div className="match-item-title">{m.match}</div>
            <div className="match-item-status">{m.status}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
