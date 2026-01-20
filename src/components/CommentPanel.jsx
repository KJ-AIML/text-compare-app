import React, { useState, useRef, useEffect } from 'react';
import './CommentPanel.css';

function CommentPanel({ panes, addComment, updateComment, removeComment }) {
  const [editingComment, setEditingComment] = useState(null);
  const [editText, setEditText] = useState('');
  const [newCommentText, setNewCommentText] = useState('');
  const [selectedHighlight, setSelectedHighlight] = useState(null);
  const editInputRef = useRef(null);

  useEffect(() => {
    if (editingComment && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [editingComment]);

  const HIGHLIGHT_COLORS = {
    yellow: 'rgba(255, 200, 0, 0.4)',
    green: 'rgba(78, 201, 176, 0.4)',
    blue: 'rgba(0, 122, 204, 0.4)',
    pink: 'rgba(244, 135, 113, 0.4)',
    purple: 'rgba(187, 115, 214, 0.4)',
    orange: 'rgba(220, 220, 170, 0.4)'
  };

  const getAllComments = () => {
    const comments = [];
    panes.forEach(pane => {
      pane.comments.forEach(comment => {
        const highlight = pane.highlights.find(h => h.id === comment.highlightId);
        if (highlight) {
          comments.push({
            ...comment,
            paneId: pane.id,
            paneTitle: pane.title,
            highlightText: pane.content.substring(highlight.start, highlight.end),
            highlightColor: highlight.color
          });
        }
      });
    });
    return comments.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  };

  const getAllHighlights = () => {
    const highlights = [];
    panes.forEach(pane => {
      pane.highlights.forEach(highlight => {
        const existingComment = pane.comments.find(c => c.highlightId === highlight.id);
        highlights.push({
          ...highlight,
          paneId: pane.id,
          paneTitle: pane.title,
          text: pane.content.substring(highlight.start, highlight.end),
          hasComment: !!existingComment,
          commentId: existingComment?.id
        });
      });
    });
    return highlights;
  };

  const handleAddComment = () => {
    if (selectedHighlight && newCommentText.trim()) {
      addComment(selectedHighlight.paneId, selectedHighlight.id, newCommentText.trim());
      setNewCommentText('');
      setSelectedHighlight(null);
    }
  };

  const handleStartEdit = (comment) => {
    setEditingComment(comment.id);
    setEditText(comment.text);
  };

  const handleSaveEdit = (comment) => {
    if (editText.trim()) {
      updateComment(comment.paneId, comment.id, editText.trim());
    }
    setEditingComment(null);
    setEditText('');
  };

  const handleCancelEdit = () => {
    setEditingComment(null);
    setEditText('');
  };

  const handleDeleteComment = (comment) => {
    if (confirm('ต้องการลบ comment นี้ใช่หรือไม่?')) {
      removeComment(comment.paneId, comment.id);
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'เมื่อสักครู่';
    if (diffMins < 60) return `${diffMins} นาทีที่แล้ว`;
    if (diffHours < 24) return `${diffHours} ชั่วโมงที่แล้ว`;
    if (diffDays < 7) return `${diffDays} วันที่แล้ว`;

    return date.toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const allComments = getAllComments();
  const allHighlights = getAllHighlights();
  const highlightsWithoutComments = allHighlights.filter(h => !h.hasComment);

  return (
    <div className="comment-panel">
      <div className="comment-panel-header">
        <h3>💬 Comments ({allComments.length})</h3>
      </div>

      {/* Add new comment */}
      <div className="add-comment-section">
        <select
          className="highlight-select"
          value={selectedHighlight?.id || ''}
          onChange={(e) => {
            const highlight = allHighlights.find(h => h.id === parseInt(e.target.value));
            setSelectedHighlight(highlight);
          }}
        >
          <option value="">-- เลือก highlight เพื่อเพิ่ม comment --</option>
          {highlightsWithoutComments.map(h => (
            <option key={h.id} value={h.id}>
              [{h.paneTitle}] {h.text.substring(0, 30)}...
            </option>
          ))}
        </select>

        <div className="comment-input-group">
          <input
            type="text"
            className="comment-input"
            placeholder="พิมพ์ comment..."
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
            disabled={!selectedHighlight}
          />
          <button
            className="add-comment-btn"
            onClick={handleAddComment}
            disabled={!selectedHighlight || !newCommentText.trim()}
          >
            เพิ่ม
          </button>
        </div>
      </div>

      {/* Comments list */}
      <div className="comments-list">
        {allComments.length === 0 ? (
          <div className="no-comments">
            <p>ยังไม่มี comments</p>
            <small>สร้าง highlight แล้วเพิ่ม comment ได้ที่นี่</small>
          </div>
        ) : (
          allComments.map(comment => (
            <div key={comment.id} className="comment-item">
              <div className="comment-header">
                <div className="comment-highlight">
                  <span
                    className="highlight-indicator"
                    style={{ backgroundColor: HIGHLIGHT_COLORS[comment.highlightColor] }}
                  />
                  <span className="comment-pane-title">[{comment.paneTitle}]</span>
                  <span className="comment-highlight-text">
                    {comment.highlightText}
                  </span>
                </div>
                <div className="comment-actions">
                  {editingComment !== comment.id && (
                    <>
                      <button
                        className="comment-action-btn"
                        onClick={() => handleStartEdit(comment)}
                        title="แก้ไข"
                      >
                        ✏️
                      </button>
                      <button
                        className="comment-action-btn delete"
                        onClick={() => handleDeleteComment(comment)}
                        title="ลบ"
                      >
                        🗑️
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="comment-body">
                {editingComment === comment.id ? (
                  <div className="comment-edit">
                    <input
                      ref={editInputRef}
                      type="text"
                      className="comment-edit-input"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') handleSaveEdit(comment);
                        if (e.key === 'Escape') handleCancelEdit();
                      }}
                    />
                    <div className="comment-edit-actions">
                      <button
                        className="comment-edit-btn save"
                        onClick={() => handleSaveEdit(comment)}
                      >
                        ✓ บันทึก
                      </button>
                      <button
                        className="comment-edit-btn cancel"
                        onClick={handleCancelEdit}
                      >
                        ✕ ยกเลิก
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="comment-text">{comment.text}</p>
                )}
              </div>

              <div className="comment-footer">
                <span className="comment-time">
                  🕐 {formatTimestamp(comment.timestamp)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default CommentPanel;
