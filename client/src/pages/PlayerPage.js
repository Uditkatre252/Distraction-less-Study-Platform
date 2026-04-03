import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { getRelatedVideos, getNote, saveNote, askChat, getMockVideos } from '../services/api';

/* ─── CSS ─────────────────────────────────────────────────────────────────── */
const styles = `
  .player-page {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--bg-void);
    overflow: hidden;
  }

  /* TOP NAV */
  .player-nav {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 10px 20px;
    background: rgba(7,7,13,0.9);
    border-bottom: 1px solid var(--border);
    backdrop-filter: blur(20px);
    z-index: 200;
    flex-shrink: 0;
  }

  .nav-back {
    display: flex; align-items: center; gap: 6px;
    font-size: 13px;
    color: var(--text-muted);
    padding: 6px 12px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    transition: all 0.2s;
    white-space: nowrap;
    text-decoration: none;
  }

  .nav-back:hover {
    color: var(--text-primary);
    border-color: var(--border-strong);
    background: var(--bg-raised);
  }

  .nav-logo {
    font-family: var(--font-display);
    font-size: 18px;
    font-weight: 800;
    color: var(--accent-primary);
    letter-spacing: -0.5px;
    text-decoration: none;
  }

  .nav-logo span { color: var(--accent-green); }

  .nav-title {
    flex: 1;
    font-size: 13px;
    font-weight: 500;
    color: var(--text-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .nav-actions {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
  }

  .nav-pill {
    display: flex; align-items: center; gap: 6px;
    padding: 5px 12px;
    border-radius: 100px;
    border: 1px solid var(--border);
    font-size: 12px;
    font-family: var(--font-mono);
    color: var(--text-muted);
    background: transparent;
    transition: all 0.2s;
    cursor: pointer;
  }

  .nav-pill.active, .nav-pill:hover {
    background: rgba(108, 99, 255, 0.1);
    border-color: var(--border-strong);
    color: var(--text-primary);
  }

  .nav-pill.save-btn {
    background: rgba(0, 217, 163, 0.1);
    border-color: rgba(0, 217, 163, 0.3);
    color: var(--accent-green);
  }

  .nav-pill.save-btn:hover {
    background: rgba(0, 217, 163, 0.2);
  }

  /* MAIN LAYOUT */
  .player-main {
    flex: 1;
    display: grid;
    grid-template-columns: 1fr;
    grid-template-rows: 1fr;
    min-height: 0;
    overflow: hidden;
  }

  /* Panel System */
  .panels-container {
    display: flex;
    height: calc(100vh - 49px);
    overflow: hidden;
  }

  /* LEFT: Related Videos (collapsible) */
  .related-panel {
    width: 0;
    overflow: hidden;
    transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    border-right: 1px solid var(--border);
    background: var(--bg-deep);
    flex-shrink: 0;
  }

  .related-panel.open {
    width: 240px;
  }

  .related-inner {
    width: 240px;
    height: 100%;
    overflow-y: auto;
    padding: 16px 12px;
  }

  .related-header {
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: var(--text-muted);
    margin-bottom: 12px;
    padding-left: 4px;
  }

  .related-item {
    display: flex;
    gap: 8px;
    padding: 8px;
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: all 0.2s;
    text-decoration: none;
    margin-bottom: 4px;
  }

  .related-item:hover {
    background: var(--bg-raised);
  }

  .related-item img {
    width: 80px;
    height: 45px;
    object-fit: cover;
    border-radius: 4px;
    flex-shrink: 0;
  }

  .related-item-info h4 {
    font-size: 11px;
    font-weight: 500;
    color: var(--text-primary);
    line-height: 1.3;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    margin-bottom: 3px;
  }

  .related-item-info span {
    font-size: 10px;
    color: var(--text-muted);
    font-family: var(--font-mono);
  }

  /* CENTER: Video */
  .video-panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    min-width: 0;
  }

  .video-embed-wrap {
    position: relative;
    background: #000;
    flex-shrink: 0;
  }

  .video-embed-wrap iframe {
    display: block;
    width: 100%;
  }

  .video-description {
    padding: 12px 16px;
    border-bottom: 1px solid var(--border);
    background: var(--bg-deep);
    flex-shrink: 0;
  }

  .video-description h2 {
    font-family: var(--font-display);
    font-size: 15px;
    font-weight: 700;
    color: var(--text-primary);
    margin-bottom: 4px;
    line-height: 1.3;
  }

  .video-description .meta {
    font-size: 11px;
    color: var(--text-muted);
    font-family: var(--font-mono);
  }

  /* DIVIDER */
  .panel-divider {
    width: 4px;
    background: var(--border);
    cursor: col-resize;
    transition: background 0.2s;
    flex-shrink: 0;
    position: relative;
  }

  .panel-divider:hover, .panel-divider.dragging {
    background: var(--accent-primary);
  }

  .panel-divider::after {
    content: '⋮⋮';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: var(--text-muted);
    font-size: 10px;
    letter-spacing: -2px;
  }

  /* RIGHT: Notes Panel */
  .notes-panel {
    display: flex;
    flex-direction: column;
    border-left: 1px solid var(--border);
    background: var(--bg-surface);
    flex-shrink: 0;
    overflow: hidden;
  }

  .notes-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    border-bottom: 1px solid var(--border);
    background: var(--bg-deep);
    flex-shrink: 0;
  }

  .notes-header-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .notes-title {
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: var(--text-muted);
  }

  .notes-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: var(--accent-green);
    opacity: 0;
    transition: opacity 0.3s;
  }

  .notes-dot.dirty { opacity: 1; }

  .notes-actions {
    display: flex;
    gap: 6px;
  }

  .note-btn {
    padding: 4px 10px;
    border-radius: var(--radius-sm);
    font-size: 11px;
    font-family: var(--font-mono);
    border: 1px solid var(--border);
    color: var(--text-muted);
    cursor: pointer;
    transition: all 0.2s;
    background: transparent;
  }

  .note-btn:hover {
    border-color: var(--border-strong);
    color: var(--text-primary);
    background: var(--bg-raised);
  }

  .note-btn.primary {
    background: rgba(108, 99, 255, 0.15);
    border-color: rgba(108, 99, 255, 0.4);
    color: var(--accent-glow);
  }

  .notes-toolbar {
    display: flex;
    gap: 4px;
    padding: 6px 10px;
    border-bottom: 1px solid var(--border);
    background: rgba(0,0,0,0.2);
    flex-shrink: 0;
    flex-wrap: wrap;
  }

  .toolbar-btn {
    padding: 3px 8px;
    border-radius: 4px;
    font-size: 12px;
    font-family: var(--font-mono);
    color: var(--text-muted);
    cursor: pointer;
    transition: all 0.15s;
    background: transparent;
    border: 1px solid transparent;
  }

  .toolbar-btn:hover {
    background: var(--bg-raised);
    border-color: var(--border);
    color: var(--text-primary);
  }

  .notes-textarea {
    flex: 1;
    width: 100%;
    padding: 16px;
    background: transparent;
    border: none;
    outline: none;
    color: var(--text-primary);
    font-family: var(--font-body);
    font-size: 14px;
    line-height: 1.7;
    resize: none;
    overflow-y: auto;
  }

  .notes-textarea::placeholder { color: var(--text-muted); }

  .notes-footer {
    padding: 6px 14px;
    border-top: 1px solid var(--border);
    display: flex;
    justify-content: space-between;
    font-size: 10px;
    font-family: var(--font-mono);
    color: var(--text-muted);
    background: var(--bg-deep);
    flex-shrink: 0;
  }

  /* BOTTOM: Chatbot */
  .chat-panel {
    border-top: 1px solid var(--border);
    background: var(--bg-deep);
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    max-height: 320px;
    min-height: 220px;
  }

  .chat-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 14px;
    border-bottom: 1px solid var(--border);
    cursor: pointer;
    user-select: none;
  }

  .chat-header-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .ai-badge {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 3px 10px;
    background: rgba(108, 99, 255, 0.12);
    border: 1px solid rgba(108, 99, 255, 0.3);
    border-radius: 100px;
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 1px;
    color: var(--accent-glow);
    text-transform: uppercase;
  }

  .ai-badge::before {
    content: '';
    width: 5px; height: 5px;
    background: var(--accent-primary);
    border-radius: 50%;
    box-shadow: 0 0 6px var(--accent-primary);
    animation: pulse 2s infinite;
  }

  .chat-toggle {
    font-size: 12px;
    color: var(--text-muted);
    font-family: var(--font-mono);
  }

  .chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 10px 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .chat-message {
    display: flex;
    gap: 8px;
    animation: fadeIn 0.3s ease;
    align-items: flex-start;
  }

  .chat-message.user { flex-direction: row-reverse; }

  .msg-avatar {
    width: 24px; height: 24px;
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 11px;
    flex-shrink: 0;
  }

  .chat-message.user .msg-avatar {
    background: rgba(108, 99, 255, 0.2);
    border: 1px solid rgba(108, 99, 255, 0.4);
  }

  .chat-message.assistant .msg-avatar {
    background: rgba(0, 217, 163, 0.1);
    border: 1px solid rgba(0, 217, 163, 0.3);
  }

  .msg-bubble {
    max-width: 80%;
    padding: 8px 12px;
    border-radius: var(--radius-md);
    font-size: 13px;
    line-height: 1.5;
  }

  .chat-message.user .msg-bubble {
    background: rgba(108, 99, 255, 0.15);
    border: 1px solid rgba(108, 99, 255, 0.25);
    color: var(--text-primary);
    border-bottom-right-radius: 4px;
  }

  .chat-message.assistant .msg-bubble {
    background: var(--bg-surface);
    border: 1px solid var(--border);
    color: var(--text-primary);
    border-bottom-left-radius: 4px;
  }

  .msg-bubble code {
    background: rgba(108, 99, 255, 0.15);
    padding: 1px 5px;
    border-radius: 3px;
    font-family: var(--font-mono);
    font-size: 11px;
  }

  .typing-indicator {
    display: flex;
    gap: 4px;
    align-items: center;
    padding: 10px 12px;
  }

  .typing-dot {
    width: 6px; height: 6px;
    background: var(--accent-primary);
    border-radius: 50%;
    animation: typing-bounce 1.2s infinite;
  }

  .typing-dot:nth-child(2) { animation-delay: 0.2s; }
  .typing-dot:nth-child(3) { animation-delay: 0.4s; }

  @keyframes typing-bounce {
    0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
    30% { transform: translateY(-6px); opacity: 1; }
  }

  .chat-input-row {
    display: flex;
    gap: 8px;
    padding: 10px 14px;
    border-top: 1px solid var(--border);
    background: rgba(0,0,0,0.2);
    flex-shrink: 0;
  }

  .chat-input {
    flex: 1;
    padding: 8px 14px;
    background: rgba(255,255,255,0.04);
    border: 1px solid var(--border);
    border-radius: 100px;
    color: var(--text-primary);
    font-size: 13px;
    font-family: var(--font-body);
    transition: all 0.2s;
    resize: none;
  }

  .chat-input:focus {
    outline: none;
    border-color: var(--accent-primary);
    box-shadow: var(--glow);
  }

  .chat-send {
    width: 34px; height: 34px;
    background: var(--accent-primary);
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s;
    flex-shrink: 0;
    align-self: flex-end;
  }

  .chat-send:hover {
    background: var(--accent-glow);
    box-shadow: var(--glow);
    transform: scale(1.05);
  }

  .chat-send:disabled {
    opacity: 0.4;
    cursor: not-allowed;
    transform: none;
  }

  .chat-suggestions {
    display: flex;
    gap: 6px;
    padding: 0 14px 8px;
    flex-wrap: wrap;
  }

  .chat-suggest-btn {
    padding: 4px 10px;
    border-radius: 100px;
    border: 1px solid var(--border);
    background: transparent;
    color: var(--text-muted);
    font-size: 11px;
    cursor: pointer;
    transition: all 0.15s;
    white-space: nowrap;
    font-family: var(--font-body);
  }

  .chat-suggest-btn:hover {
    border-color: var(--border-strong);
    color: var(--text-primary);
    background: var(--bg-raised);
  }

  .empty-chat {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 16px;
  }

  .empty-chat p {
    font-size: 12px;
    color: var(--text-muted);
    line-height: 1.5;
  }

  .save-toast {
    position: fixed;
    bottom: 24px;
    right: 24px;
    padding: 10px 20px;
    background: rgba(0, 217, 163, 0.1);
    border: 1px solid rgba(0, 217, 163, 0.4);
    border-radius: var(--radius-md);
    color: var(--accent-green);
    font-family: var(--font-mono);
    font-size: 12px;
    z-index: 1000;
    animation: fadeIn 0.2s ease;
  }
`;

/* ─── Markdown parser ────────────────────────────────────────────────────── */
function parseMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/^• (.+)/gm, '<li>$1</li>')
    .replace(/^- (.+)/gm, '<li>$1</li>')
    .replace(/\n/g, '<br/>');
}

/* ─── Component ──────────────────────────────────────────────────────────── */
export default function PlayerPage() {
  const { videoId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const videoTitle = searchParams.get('title') || 'Video';

  // Layout state
  const [showRelated, setShowRelated] = useState(false);
  const [noteWidth, setNoteWidth] = useState(380);
  const [chatOpen, setChatOpen] = useState(true);
  const isDragging = useRef(false);
  const dragStartX = useRef(0);
  const dragStartW = useRef(0);

  // Data state
  const [relatedVideos, setRelatedVideos] = useState([]);
  const [note, setNote] = useState('');
  const [noteDirty, setNoteDirty] = useState(false);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const chatEndRef = useRef(null);
  const noteRef = useRef(null);
  const autoSaveTimer = useRef(null);

  // Video height calc
  const [videoHeight, setVideoHeight] = useState(0);
  const videoPanelRef = useRef(null);

  useEffect(() => {
    const calc = () => {
      if (videoPanelRef.current) {
        const w = videoPanelRef.current.offsetWidth;
        setVideoHeight(Math.round(w * 9 / 16));
      }
    };
    calc();
    const ro = new ResizeObserver(calc);
    if (videoPanelRef.current) ro.observe(videoPanelRef.current);
    return () => ro.disconnect();
  }, []);

  // Load related videos
  useEffect(() => {
    getRelatedVideos(videoId)
      .then(r => setRelatedVideos(r.data.videos))
      .catch(() => setRelatedVideos(getMockVideos('Related').slice(0, 6)));
  }, [videoId]);

  // Load saved note
  useEffect(() => {
    getNote(videoId)
      .then(r => setNote(r.data.content || ''))
      .catch(() => {});
  }, [videoId]);

  // Auto-save
  useEffect(() => {
    if (!noteDirty) return;
    clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => {
      saveNote(videoId, note, videoTitle).catch(() => {});
      setNoteDirty(false);
    }, 2000);
    return () => clearTimeout(autoSaveTimer.current);
  }, [note, noteDirty, videoId, videoTitle]);

  // Scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Drag to resize notes panel
  const onDividerMouseDown = useCallback((e) => {
    isDragging.current = true;
    dragStartX.current = e.clientX;
    dragStartW.current = noteWidth;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const onMove = (e) => {
      if (!isDragging.current) return;
      const delta = dragStartX.current - e.clientX;
      const newW = Math.max(280, Math.min(700, dragStartW.current + delta));
      setNoteWidth(newW);
    };
    const onUp = () => {
      isDragging.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [noteWidth]);

  const handleSaveNote = async () => {
    await saveNote(videoId, note, videoTitle).catch(() => {});
    setNoteDirty(false);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const insertText = (before, after = '') => {
    const el = noteRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = note.substring(start, end);
    const newText = note.substring(0, start) + before + selected + after + note.substring(end);
    setNote(newText);
    setNoteDirty(true);
    setTimeout(() => {
      el.focus();
      el.selectionStart = start + before.length;
      el.selectionEnd = start + before.length + selected.length;
    }, 0);
  };

  const sendMessage = async (text = chatInput) => {
    if (!text.trim() || isTyping) return;
    const userMsg = { role: 'user', content: text.trim() };
    setMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsTyping(true);

    try {
      const res = await askChat(
        text.trim(), videoTitle, '', messages.slice(-6)
      );
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.answer }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.'
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const quickSuggestions = [
    'Summarize this video',
    'What are the key concepts?',
    'Explain in simple terms',
    'Quiz me on this topic'
  ];

  const wordCount = note.trim() ? note.trim().split(/\s+/).length : 0;

  return (
    <div className="player-page">
      <style>{styles}</style>

      {/* NAV */}
      <nav className="player-nav">
        <Link to="/search" className="nav-back">← Back</Link>
        <Link to="/" className="nav-logo">D<span>S</span>P</Link>
        <div className="nav-title">{videoTitle}</div>
        <div className="nav-actions">
          <button
            className={`nav-pill ${showRelated ? 'active' : ''}`}
            onClick={() => setShowRelated(p => !p)}
          >
            📋 Related
          </button>
          <button
            className="nav-pill save-btn"
            onClick={handleSaveNote}
          >
            💾 Save Notes
          </button>
        </div>
      </nav>

      {/* PANELS */}
      <div className="panels-container">

        {/* RELATED SIDEBAR */}
        <div className={`related-panel ${showRelated ? 'open' : ''}`}>
          <div className="related-inner">
            <div className="related-header">Related Videos</div>
            {relatedVideos.map((v, i) => (
              <Link
                key={v.id + i}
                to={`/watch/${v.id}?title=${encodeURIComponent(v.title)}`}
                className="related-item"
              >
                <img
                  src={v.thumbnail || `https://img.youtube.com/vi/${v.id}/default.jpg`}
                  alt={v.title}
                />
                <div className="related-item-info">
                  <h4>{v.title}</h4>
                  <span>{v.channelTitle}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* VIDEO + CHAT (center) */}
        <div
          className="video-panel"
          ref={videoPanelRef}
        >
          {/* VIDEO EMBED */}
          <div className="video-embed-wrap">
            <iframe
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
              title={videoTitle}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ height: videoHeight || 320 }}
            />
          </div>

          {/* VIDEO META */}
          <div className="video-description">
            <h2>{videoTitle}</h2>
            <div className="meta">
              youtube.com/watch?v={videoId} · Focus Mode Active
            </div>
          </div>

          {/* CHAT PANEL */}
          <div className="chat-panel">
            <div className="chat-header" onClick={() => setChatOpen(p => !p)}>
              <div className="chat-header-left">
                <div className="ai-badge">AI Assistant</div>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Ask anything about this video
                </span>
              </div>
              <span className="chat-toggle">{chatOpen ? '▼' : '▲'}</span>
            </div>

            {chatOpen && (
              <>
                <div className="chat-messages">
                  {messages.length === 0 ? (
                    <div className="empty-chat">
                      <p>🤖 I'm your study assistant.<br/>Ask me to summarize, explain, or quiz you on this video.</p>
                    </div>
                  ) : (
                    messages.map((m, i) => (
                      <div key={i} className={`chat-message ${m.role}`}>
                        <div className="msg-avatar">
                          {m.role === 'user' ? '👤' : '🤖'}
                        </div>
                        <div
                          className="msg-bubble"
                          dangerouslySetInnerHTML={{ __html: parseMarkdown(m.content) }}
                        />
                      </div>
                    ))
                  )}
                  {isTyping && (
                    <div className="chat-message assistant">
                      <div className="msg-avatar">🤖</div>
                      <div className="msg-bubble">
                        <div className="typing-indicator">
                          <div className="typing-dot" />
                          <div className="typing-dot" />
                          <div className="typing-dot" />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {messages.length === 0 && (
                  <div className="chat-suggestions">
                    {quickSuggestions.map(s => (
                      <button
                        key={s}
                        className="chat-suggest-btn"
                        onClick={() => sendMessage(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                <div className="chat-input-row">
                  <input
                    className="chat-input"
                    type="text"
                    placeholder="Ask about this video..."
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                    disabled={isTyping}
                  />
                  <button
                    className="chat-send"
                    onClick={() => sendMessage()}
                    disabled={isTyping || !chatInput.trim()}
                  >
                    ↑
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* DRAG DIVIDER */}
        <div
          className="panel-divider"
          onMouseDown={onDividerMouseDown}
        />

        {/* NOTES PANEL */}
        <div
          className="notes-panel"
          style={{ width: noteWidth }}
        >
          <div className="notes-header">
            <div className="notes-header-left">
              <span className="notes-title">📝 Notes</span>
              <div className={`notes-dot ${noteDirty ? 'dirty' : ''}`} title="Unsaved changes" />
            </div>
            <div className="notes-actions">
              <button className="note-btn" onClick={() => setNote('')}>Clear</button>
              <button
                className="note-btn"
                onClick={() => {
                  const blob = new Blob([note], { type: 'text/plain' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${videoTitle.slice(0, 30)}-notes.txt`;
                  a.click();
                }}
              >
                Export
              </button>
              <button className="note-btn primary" onClick={handleSaveNote}>Save</button>
            </div>
          </div>

          <div className="notes-toolbar">
            <button className="toolbar-btn" onClick={() => insertText('**', '**')} title="Bold">B</button>
            <button className="toolbar-btn" onClick={() => insertText('*', '*')} title="Italic" style={{ fontStyle: 'italic' }}>I</button>
            <button className="toolbar-btn" onClick={() => insertText('`', '`')} title="Code" style={{ fontFamily: 'monospace' }}>{ }</button>
            <button className="toolbar-btn" onClick={() => insertText('\n## ')} title="Heading">H2</button>
            <button className="toolbar-btn" onClick={() => insertText('\n• ')} title="Bullet">•</button>
            <button className="toolbar-btn" onClick={() => insertText('\n□ ')} title="Checkbox">□</button>
            <button className="toolbar-btn" onClick={() => insertText(`\n[${new Date().toLocaleTimeString()}] `)} title="Timestamp">⏱</button>
            <button className="toolbar-btn" onClick={() => insertText('\n---\n')} title="Divider">—</button>
          </div>

          <textarea
            ref={noteRef}
            className="notes-textarea"
            value={note}
            onChange={e => { setNote(e.target.value); setNoteDirty(true); }}
            placeholder={`Notes for: ${videoTitle}\n\nStart typing... Notes auto-save every 2 seconds.\n\nTips:\n• Use toolbar buttons for formatting\n• ⏱ to add timestamps\n• Ctrl+S to save manually`}
            spellCheck
          />

          <div className="notes-footer">
            <span>{wordCount} words · {note.length} chars</span>
            <span>{noteDirty ? '● Unsaved' : '✓ Saved'}</span>
          </div>
        </div>
      </div>

      {/* SAVE TOAST */}
      {showToast && (
        <div className="save-toast">✓ Notes saved successfully</div>
      )}
    </div>
  );
}
