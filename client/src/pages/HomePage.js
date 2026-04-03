import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';

const float = keyframes`
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  33% { transform: translateY(-12px) rotate(1deg); }
  66% { transform: translateY(-6px) rotate(-1deg); }
`;

const gradientShift = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const scanline = keyframes`
  0% { transform: translateY(-100%); }
  100% { transform: translateY(100vh); }
`;

const Container = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  background: var(--bg-void);
`;

const Grid = styled.div`
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(108, 99, 255, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(108, 99, 255, 0.04) 1px, transparent 1px);
  background-size: 60px 60px;
  mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%);
`;

const GlowOrb = styled.div`
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  pointer-events: none;

  &.orb1 {
    width: 500px; height: 500px;
    background: radial-gradient(circle, rgba(108, 99, 255, 0.15) 0%, transparent 70%);
    top: -100px; left: -100px;
    animation: ${float} 8s ease-in-out infinite;
  }
  &.orb2 {
    width: 400px; height: 400px;
    background: radial-gradient(circle, rgba(0, 217, 163, 0.1) 0%, transparent 70%);
    bottom: -50px; right: -50px;
    animation: ${float} 10s ease-in-out infinite reverse;
  }
  &.orb3 {
    width: 300px; height: 300px;
    background: radial-gradient(circle, rgba(255, 107, 107, 0.08) 0%, transparent 70%);
    top: 50%; left: 60%;
    animation: ${float} 12s ease-in-out infinite 2s;
  }
`;

const Scanline = styled.div`
  position: absolute;
  left: 0; right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(108, 99, 255, 0.2), transparent);
  animation: ${scanline} 6s linear infinite;
  pointer-events: none;
`;

const Content = styled.div`
  position: relative;
  z-index: 10;
  text-align: center;
  max-width: 750px;
  padding: 40px 24px;
  animation: fadeIn 0.8s ease forwards;
`;

const Badge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  background: rgba(108, 99, 255, 0.1);
  border: 1px solid rgba(108, 99, 255, 0.3);
  border-radius: 100px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 2px;
  color: var(--accent-glow);
  margin-bottom: 32px;
  text-transform: uppercase;

  &::before {
    content: '';
    width: 6px; height: 6px;
    background: var(--accent-green);
    border-radius: 50%;
    box-shadow: 0 0 8px var(--accent-green);
    animation: pulse 2s infinite;
  }
`;

const Title = styled.h1`
  font-family: var(--font-display);
  font-size: clamp(42px, 8vw, 80px);
  font-weight: 800;
  line-height: 1.0;
  letter-spacing: -2px;
  margin-bottom: 12px;

  .dsp {
    display: block;
    background: linear-gradient(135deg, #6c63ff, #8b82ff, #00d9a3, #6c63ff);
    background-size: 200% 200%;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    animation: ${gradientShift} 4s ease infinite;
  }
`;

const Subtitle = styled.p`
  font-family: var(--font-body);
  font-size: 18px;
  font-weight: 300;
  color: var(--text-secondary);
  margin-bottom: 48px;
  letter-spacing: 0.3px;

  strong {
    color: var(--text-primary);
    font-weight: 500;
  }
`;

const SearchWrapper = styled.div`
  position: relative;
  width: 100%;
  max-width: 600px;
  margin: 0 auto 24px;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 18px 140px 18px 24px;
  background: rgba(255, 255, 255, 0.04);
  border: 1.5px solid var(--border-strong);
  border-radius: var(--radius-lg);
  color: var(--text-primary);
  font-size: 16px;
  font-family: var(--font-body);
  transition: all var(--transition);
  backdrop-filter: blur(20px);

  &::placeholder { color: var(--text-muted); }

  &:focus {
    outline: none;
    border-color: var(--accent-primary);
    box-shadow: var(--glow-strong), inset 0 0 30px rgba(108, 99, 255, 0.05);
    background: rgba(108, 99, 255, 0.06);
  }
`;

const SearchBtn = styled.button`
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  padding: 10px 22px;
  background: var(--accent-primary);
  color: white;
  font-family: var(--font-display);
  font-size: 14px;
  font-weight: 600;
  border-radius: var(--radius-md);
  transition: all var(--transition);
  letter-spacing: 0.5px;

  &:hover {
    background: var(--accent-glow);
    box-shadow: var(--glow);
    transform: translateY(-50%) scale(1.02);
  }

  &:active { transform: translateY(-50%) scale(0.98); }
`;

const Suggestions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
  margin-top: 16px;
`;

const SuggestChip = styled.button`
  padding: 6px 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border);
  border-radius: 100px;
  color: var(--text-secondary);
  font-size: 13px;
  font-family: var(--font-body);
  transition: all var(--transition);

  &:hover {
    background: rgba(108, 99, 255, 0.1);
    border-color: var(--border-strong);
    color: var(--text-primary);
    transform: translateY(-1px);
  }
`;

const Features = styled.div`
  display: flex;
  gap: 20px;
  margin-top: 60px;
  justify-content: center;
  flex-wrap: wrap;
`;

const FeatureCard = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 20px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  font-size: 13px;
  color: var(--text-secondary);
  transition: all var(--transition);

  &:hover {
    border-color: var(--border-strong);
    color: var(--text-primary);
    transform: translateY(-2px);
    background: rgba(108, 99, 255, 0.05);
  }

  .icon { font-size: 16px; }
`;

const suggestions = [
  'Machine Learning', 'React.js', 'Data Structures', 'Python', 
  'Physics', 'Calculus', 'SQL', 'Operating Systems'
];

export default function HomePage() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (q = query) => {
    if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <Container>
      <Grid />
      <GlowOrb className="orb1" />
      <GlowOrb className="orb2" />
      <GlowOrb className="orb3" />
      <Scanline />

      <Content>
        <Badge>✦ Focus Mode Study Platform</Badge>

        <Title>
          Learn Without<br />
          <span className="dsp">Distraction</span>
        </Title>

        <Subtitle>
          Search YouTube videos, take <strong>smart notes</strong>, and get
          instant <strong>AI explanations</strong> — all in one focused workspace.
        </Subtitle>

        <SearchWrapper>
          <SearchInput
            type="text"
            placeholder="Search any topic to study..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            autoFocus
          />
          <SearchBtn onClick={() => handleSearch()}>Search →</SearchBtn>
        </SearchWrapper>

        <Suggestions>
          {suggestions.map(s => (
            <SuggestChip key={s} onClick={() => handleSearch(s)}>
              {s}
            </SuggestChip>
          ))}
        </Suggestions>

        <Features>
          <FeatureCard><span className="icon">🎥</span> YouTube Integration</FeatureCard>
          <FeatureCard><span className="icon">📝</span> Smart Notepad</FeatureCard>
          <FeatureCard><span className="icon">🤖</span> AI Study Assistant</FeatureCard>
          <FeatureCard><span className="icon">🎯</span> Distraction Free</FeatureCard>
        </Features>
      </Content>
    </Container>
  );
}
