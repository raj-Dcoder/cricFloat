import React from 'react';
import { Minimize2, Settings, List, X } from 'lucide-react';

export default function ExpandedScore({ data, onCollapse, onSwitchMatch, onClose }) {
  if (!data) return <div className="expanded-view">Loading...</div>;

  const renderBall = (ball, index) => {
    let className = "ball";
    if (ball === 'W') className += " wicket";
    else if (ball === '4') className += " boundary";
    else if (ball === '6') className += " six";
    return <div key={index} className={className}>{ball}</div>;
  };

  return (
    <div className="expanded-view">
      <div className="expanded-header">
        <div>
          <div className="score-main">
            <span className="team-name">{data.battingTeam}</span> {data.score} <span className="overs">({data.overs})</span>
          </div>
          <div className="score-sub">{data.status}</div>
        </div>
        <div className="controls">
          <button className="icon-btn" onClick={onSwitchMatch} title="Switch Match">
            <List size={14} />
          </button>
          <button className="icon-btn" onClick={onCollapse} title="Minimize">
            <Minimize2 size={14} />
          </button>
          <button className="icon-btn close-btn" onClick={onClose} title="Close Widget">
            <X size={14} />
          </button>
        </div>
      </div>

      <table className="batter-table">
        <thead>
          <tr>
            <th>Batter</th>
            <th>R</th>
            <th>B</th>
            <th>SR</th>
          </tr>
        </thead>
        <tbody>
          {data.batters.map((b, i) => (
            <tr key={i}>
              <td className="batter-name">
                {b.name} {b.striker && <span className="striker-icon">*</span>}
              </td>
              <td style={{ fontWeight: 600 }}>{b.runs}</td>
              <td>{b.balls}</td>
              <td>{((b.runs / b.balls) * 100).toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div>
        <div className="bowler-info">
          <span>Bowler: <strong>{data.bowler.name}</strong></span>
          <span>{data.bowler.wickets}/{data.bowler.runs} ({data.bowler.overs})</span>
        </div>
        <div className="recent-balls">
          <span style={{color: '#888', marginRight: '4px'}}>Recent:</span>
          {data.recentBalls.map((ball, i) => renderBall(ball, i))}
        </div>
      </div>
    </div>
  );
}
