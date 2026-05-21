import React, { useState, useEffect } from 'react';
import CompactScore from './components/CompactScore';
import ExpandedScore from './components/ExpandedScore';
import MatchSelector from './components/MatchSelector';
import { fetchLiveMatches, fetchMatchDetails } from './api/cricketApi';

function App() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  const [matches, setMatches] = useState([]);
  const [selectedMatchId, setSelectedMatchId] = useState(null);
  const [enrichedData, setEnrichedData] = useState(null);

  // Fetch Match List (Summary)
  useEffect(() => {
    const loadList = () => {
      fetchLiveMatches().then(data => {
        setMatches(data);
        setSelectedMatchId(prev => {
          if (!prev && data.length > 0) return data[0].id;
          return prev;
        });
      });
    };
    
    loadList();
    // Poll the overall match list every 3 minutes (180s) to save API limits
    const interval = setInterval(loadList, 180000); 
    return () => clearInterval(interval);
  }, []);

  // Fetch specific Match Details (Leanback) for the selected match
  useEffect(() => {
    if (!selectedMatchId || matches.length === 0) return;
    
    const summary = matches.find(m => m.id === selectedMatchId) || matches[0];
    
    const loadDetails = () => {
      fetchMatchDetails(summary).then(data => setEnrichedData(data));
    };

    loadDetails();
    // Poll specific match details every 45 seconds
    const interval = setInterval(loadDetails, 45000);
    return () => clearInterval(interval);
  }, [selectedMatchId, matches]);

  const resizeWindow = (width, height) => {
    if (window.require) {
      const { ipcRenderer } = window.require('electron');
      ipcRenderer.send('resize-window', { width, height });
    }
  };

  const handleExpand = () => {
    setIsExpanded(true);
    resizeWindow(300, 260);
  };

  const handleClose = () => {
    if (window.require) {
      const { ipcRenderer } = window.require('electron');
      ipcRenderer.send('close-app');
    }
  };

  const handleCollapse = () => {
    setIsExpanded(false);
    resizeWindow(300, 85);
  };

  const openSelector = () => {
    setIsSelecting(true);
    resizeWindow(300, 220); 
  };

  const selectMatch = (id) => {
    if (id) setSelectedMatchId(id);
    setIsSelecting(false);
    if (isExpanded) resizeWindow(300, 260);
    else resizeWindow(300, 85);
  };

  if (matches.length === 0) {
    return <div className="widget-container"><div className="compact-view">Loading...</div></div>;
  }

  if (isSelecting) {
    return (
      <div className="widget-container">
        <MatchSelector 
          matches={matches} 
          onSelect={selectMatch} 
          onCancel={() => selectMatch(selectedMatchId)}
        />
      </div>
    );
  }

  // Use enriched data if available for the selected match, otherwise fallback to summary
  let selectedData = matches.find(m => m.id === selectedMatchId) || matches[0];
  if (enrichedData && enrichedData.id === selectedData.id) {
    selectedData = enrichedData;
  }

  return (
    <div className="widget-container">
      {isExpanded ? (
        <ExpandedScore data={selectedData} onCollapse={handleCollapse} onSwitchMatch={openSelector} onClose={handleClose} />
      ) : (
        <CompactScore data={selectedData} onExpand={handleExpand} onSwitchMatch={openSelector} onClose={handleClose} />
      )}
    </div>
  );
}

export default App;
