import React, { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';

const FlipScore = ({ score, prevScore }) => {
  const goingUp = score >= prevScore;

  // The half that gets revealed shows new score; the half that gets covered shows old score
  const topStatic    = goingUp ? score     : prevScore;
  const bottomStatic = goingUp ? prevScore : score;

  return (
    <div className="flip-card">
      <div className="half top-half">
        <div className="half-inner"><span className="score-num">{topStatic}</span></div>
      </div>
      <div className="half bottom-half">
        <div className="half-inner"><span className="score-num">{bottomStatic}</span></div>
      </div>

      {/* Leaving flap — shows old score, folds away */}
      <div key={`leave-${score}-${prevScore}`}
        className={`flap ${goingUp ? 'flap-top fold-down' : 'flap-bottom fold-up'}`}>
        <div className="half-inner"><span className="score-num">{prevScore}</span></div>
      </div>

      {/* Arriving flap — shows new score, unfolds in */}
      <div key={`arrive-${score}-${prevScore}`}
        className={`flap ${goingUp ? 'flap-bottom unfold-down' : 'flap-top unfold-up'}`}>
        <div className="half-inner"><span className="score-num">{score}</span></div>
      </div>
    </div>
  );
};

const TeamPanel = ({ score, color, onScoreChange }) => {
  const [prevScore, setPrevScore] = useState(score);
  const touchStartY = useRef(null);
  const touchHandled = useRef(false);
  const areaRef = useRef(null);

  const change = useCallback((delta) => {
    if (score + delta < 0) return;
    setPrevScore(score);
    onScoreChange(delta);
  }, [score, onScoreChange]);

  const handleClick = (e) => {
    if (touchHandled.current) { touchHandled.current = false; return; }
    const rect = areaRef.current.getBoundingClientRect();
    const relY = e.clientY - rect.top;
    change(relY < rect.height / 2 ? +1 : -1);
  };

  const handleTouchStart = (e) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    touchHandled.current = true;
    const touch = e.changedTouches[0];
    const dy = touchStartY.current - touch.clientY;
    if (Math.abs(dy) > 20) {
      change(dy > 0 ? +1 : -1);
    } else {
      const rect = areaRef.current.getBoundingClientRect();
      change(touch.clientY - rect.top < rect.height / 2 ? +1 : -1);
    }
    touchStartY.current = null;
  };

  return (
    <div className="team-panel" style={{ '--color': color }}>
      <div
        ref={areaRef}
        className="score-area"
        onClick={handleClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="hint top">▲</div>
        <FlipScore score={score} prevScore={prevScore} />
        <div className="hint bottom">▼</div>
      </div>
    </div>
  );
};

const App = () => {
  const [isPortrait, setIsPortrait] = useState(window.innerHeight > window.innerWidth);
  const [teamAScore, setTeamAScore] = useState(0);
  const [teamBScore, setTeamBScore] = useState(0);

  useEffect(() => {
    const fn = () => setIsPortrait(window.innerHeight > window.innerWidth);
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, []);

  const handleReset = () => {
    if (window.confirm('重置所有分數？')) {
      setTeamAScore(0);
      setTeamBScore(0);
    }
  };

  return (
    <div className={`app ${isPortrait ? 'portrait' : 'landscape'}`}>
      <TeamPanel score={teamAScore} color="#4a9eff" onScoreChange={d => setTeamAScore(s => s + d)} />
      <div className="divider">
        <button className="reset-btn" onClick={handleReset}>重置</button>
      </div>
      <TeamPanel score={teamBScore} color="#ff6b6b" onScoreChange={d => setTeamBScore(s => s + d)} />
    </div>
  );
};

export default App;
