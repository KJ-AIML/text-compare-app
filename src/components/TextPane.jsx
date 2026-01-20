import React, { useState, useRef, useEffect } from 'react';
import './TextPane.css';

function TextPane({ pane, index, isActive, setActive, updateContent, addHighlight, removeHighlight, selectedColor, updateTitle, onExport }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editContent, setEditContent] = useState(pane.content);
  const [editTitle, setEditTitle] = useState(pane.title);
  const textareaRef = useRef(null);
  const displayRef = useRef(null);
  const titleInputRef = useRef(null);

  useEffect(() => {
    setEditContent(pane.content);
  }, [pane.content]);

  useEffect(() => {
    setEditTitle(pane.title);
  }, [pane.title]);

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  const HIGHLIGHT_COLORS = {
    yellow: 'rgba(255, 200, 0, 0.4)',
    green: 'rgba(78, 201, 176, 0.4)',
    blue: 'rgba(0, 122, 204, 0.4)',
    pink: 'rgba(244, 135, 113, 0.4)',
    purple: 'rgba(187, 115, 214, 0.4)',
    orange: 'rgba(220, 220, 170, 0.4)'
  };

  const handleSave = () => {
    updateContent(pane.id, editContent);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditContent(pane.content);
    setIsEditing(false);
  };

  const handleSaveTitle = () => {
    if (editTitle.trim()) {
      updateTitle(pane.id, editTitle.trim());
    }
    setIsEditingTitle(false);
  };

  const handleCancelTitle = () => {
    setEditTitle(pane.title);
    setIsEditingTitle(false);
  };

  const handleTitleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSaveTitle();
    } else if (e.key === 'Escape') {
      handleCancelTitle();
    }
  };

  const handleTextSelect = () => {
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const displayElement = displayRef.current;

      if (displayElement && displayElement.contains(range.commonAncestorContainer)) {
        const preRange = document.createRange();
        preRange.selectNodeContents(displayElement);
        preRange.setEnd(range.startContainer, range.startOffset);
        const start = preRange.toString().length;

        const end = start + range.toString().length;

        if (start < end) {
          addHighlight(pane.id, start, end, selectedColor);
          selection.removeAllRanges();
        }
      }
    }
  };

  const handleHighlightClick = (e, highlightId) => {
    e.stopPropagation();
    if (confirm('ต้องการลบ highlight นี้ใช่หรือไม่?')) {
      removeHighlight(pane.id, highlightId);
    }
  };

  const renderHighlightedText = () => {
    if (!pane.content) {
      return <span className="empty-text">คลิกเพื่อแก้ไขข้อความ...</span>;
    }

    const text = pane.content;
    const sortedHighlights = [...pane.highlights].sort((a, b) => a.start - b.start);

    if (sortedHighlights.length === 0) {
      return text;
    }

    const result = [];
    let lastIndex = 0;

    sortedHighlights.forEach((highlight) => {
      // Add text before highlight
      if (highlight.start > lastIndex) {
        result.push(
          <span key={`text-${highlight.id}`}>
            {text.substring(lastIndex, highlight.start)}
          </span>
        );
      }

      // Add highlighted text
      const highlightedText = text.substring(highlight.start, highlight.end);
      result.push(
        <mark
          key={highlight.id}
          className="highlight-mark"
          style={{ backgroundColor: HIGHLIGHT_COLORS[highlight.color] || HIGHLIGHT_COLORS.yellow }}
          onClick={(e) => handleHighlightClick(e, highlight.id)}
          title="คลิกเพื่อลบ highlight"
        >
          {highlightedText}
        </mark>
      );

      lastIndex = highlight.end;
    });

    // Add remaining text
    if (lastIndex < text.length) {
      result.push(
        <span key="text-end">
          {text.substring(lastIndex)}
        </span>
      );
    }

    return result;
  };

  const lineCount = editContent.split('\n').length;

  return (
    <div className={`text-pane ${isActive ? 'active' : ''}`} onClick={setActive}>
      <div className="pane-header">
        {isEditingTitle ? (
          <div className="pane-title-edit">
            <input
              ref={titleInputRef}
              type="text"
              className="pane-title-input"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={handleTitleKeyDown}
              onBlur={handleSaveTitle}
            />
          </div>
        ) : (
          <span
            className="pane-title"
            onClick={() => setIsEditingTitle(true)}
            title="คลิกเพื่อแก้ไขชื่อ"
          >
            {pane.title}
          </span>
        )}
        <div className="pane-actions">
          <span className="pane-stats">
            {pane.content.length} ตัวอักษร | {pane.highlights.length} highlights | {pane.comments.length} comments
          </span>
          {!isEditing ? (
            <>
              <button
                className="pane-action-btn"
                onClick={() => setIsEditing(true)}
                title="แก้ไขข้อความ"
              >
                ✏️
              </button>
              <button
                className="pane-action-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onExport();
                }}
                title="ส่งออกข้อความ"
              >
                📤
              </button>
            </>
          ) : (
            <>
              <button
                className="pane-action-btn"
                onClick={handleSave}
                title="บันทึก"
              >
                ✓
              </button>
              <button
                className="pane-action-btn"
                onClick={handleCancel}
                title="ยกเลิก"
              >
                ✕
              </button>
            </>
          )}
        </div>
      </div>

      <div className="pane-content">
        {isEditing ? (
          <div className="edit-mode">
            <div className="line-numbers">
              {Array.from({ length: Math.max(lineCount, 1) }, (_, i) => (
                <div key={i} className="line-number">{i + 1}</div>
              ))}
            </div>
            <textarea
              ref={textareaRef}
              className="text-editor"
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              placeholder="วางหรือพิมพ์ข้อความที่นี่..."
              autoFocus
              onFocus={(e) => {
                const length = e.target.value.length;
                e.target.setSelectionRange(length, length);
              }}
            />
          </div>
        ) : (
          <div className="view-mode">
            <div className="view-actions">
              <button
                className="highlight-btn"
                onClick={handleTextSelect}
                title="Highlight ข้อความที่เลือก"
              >
                🖍️ Highlight ที่เลือก
              </button>
            </div>
            <div
              ref={displayRef}
              className="text-display"
              onDoubleClick={() => setIsEditing(true)}
            >
              {renderHighlightedText()}
            </div>
          </div>
        )}
      </div>

      {pane.highlights.length > 0 && !isEditing && (
        <div className="pane-highlights">
          <span className="highlights-label">Highlights:</span>
          {pane.highlights.map(h => (
            <span
              key={h.id}
              className="highlight-tag"
              style={{ backgroundColor: HIGHLIGHT_COLORS[h.color] }}
              onClick={() => removeHighlight(pane.id, h.id)}
            >
              {pane.content.substring(h.start, h.end).substring(0, 20)}...
              <span className="remove-icon">×</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default TextPane;
