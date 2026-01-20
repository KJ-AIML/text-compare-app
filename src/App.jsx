import React, { useState, useCallback, useEffect, useRef } from 'react';
import TextPane from './components/TextPane';
import CommentPanel from './components/CommentPanel';
import Toast from './components/Toast';
import './App.css';

const HIGHLIGHT_COLORS = [
  { name: 'yellow', value: 'var(--highlight-yellow)', label: 'เหลือง' },
  { name: 'green', value: 'var(--highlight-green)', label: 'เขียว' },
  { name: 'blue', value: 'var(--highlight-blue)', label: 'ฟ้า' },
  { name: 'pink', value: 'var(--highlight-pink)', label: 'ชมพู' },
  { name: 'purple', value: 'var(--highlight-purple)', label: 'ม่วง' },
  { name: 'orange', value: 'var(--highlight-orange)', label: 'ส้ม' }
];

const INITIAL_PANES = [
  { id: 1, title: 'หน้าต่าง 1', content: '', highlights: [], comments: [] },
  { id: 2, title: 'หน้าต่าง 2', content: '', highlights: [], comments: [] },
  { id: 3, title: 'หน้าต่าง 3', content: '', highlights: [], comments: [] }
];

function App() {
  const [panes, setPanes] = useState(INITIAL_PANES);
  const [selectedColor, setSelectedColor] = useState(HIGHLIGHT_COLORS[0].name);
  const [activePaneId, setActivePaneId] = useState(1);
  const [filePath, setFilePath] = useState(null);
  const [fileName, setFileName] = useState('Untitled');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSavedPanes, setLastSavedPanes] = useState(JSON.stringify(INITIAL_PANES));
  const [showComments, setShowComments] = useState(true);
  const [toasts, setToasts] = useState([]);

  // Track unsaved changes
  useEffect(() => {
    const currentPanes = JSON.stringify(panes);
    setHasUnsavedChanges(currentPanes !== lastSavedPanes);

    // Update window title
    const unsavedIndicator = hasUnsavedChanges ? '● ' : '';
    document.title = `${unsavedIndicator}${fileName} - Text Compare App`;
  }, [panes, lastSavedPanes, fileName, hasUnsavedChanges]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl+S or Cmd+S - Save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveData();
      }
      // Ctrl+O or Cmd+O - Open
      if ((e.ctrlKey || e.metaKey) && e.key === 'o') {
        e.preventDefault();
        loadData();
      }
      // Ctrl+N or Cmd+N - New
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        newFile();
      }
      // Ctrl+Shift+S or Cmd+Shift+S - Save As
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'S') {
        e.preventDefault();
        saveDataAs();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const getFileName = (path) => {
    if (!path) return 'Untitled';
    const parts = path.split(/[/\\]/);
    return parts[parts.length - 1];
  };

  const markAsSaved = useCallback((newFilePath) => {
    setLastSavedPanes(JSON.stringify(panes));
    setFilePath(newFilePath);
    setFileName(getFileName(newFilePath));
    setHasUnsavedChanges(false);
  }, [panes]);

  const updatePaneContent = useCallback((paneId, content) => {
    setPanes(prev => prev.map(pane =>
      pane.id === paneId ? { ...pane, content } : pane
    ));
  }, []);

  const updatePaneTitle = useCallback((paneId, title) => {
    setPanes(prev => prev.map(pane =>
      pane.id === paneId ? { ...pane, title } : pane
    ));
  }, []);

  const addHighlight = useCallback((paneId, start, end, color) => {
    setPanes(prev => prev.map(pane => {
      if (pane.id === paneId) {
        const newHighlight = {
          id: Date.now(),
          start,
          end,
          color: color || selectedColor
        };
        return { ...pane, highlights: [...pane.highlights, newHighlight] };
      }
      return pane;
    }));
  }, [selectedColor]);

  const removeHighlight = useCallback((paneId, highlightId) => {
    setPanes(prev => prev.map(pane => {
      if (pane.id === paneId) {
        return {
          ...pane,
          highlights: pane.highlights.filter(h => h.id !== highlightId),
          comments: pane.comments.filter(c => c.highlightId !== highlightId)
        };
      }
      return pane;
    }));
  }, []);

  const addComment = useCallback((paneId, highlightId, text) => {
    setPanes(prev => prev.map(pane => {
      if (pane.id === paneId) {
        const newComment = {
          id: Date.now(),
          highlightId,
          text,
          timestamp: new Date().toISOString()
        };
        return { ...pane, comments: [...pane.comments, newComment] };
      }
      return pane;
    }));
  }, []);

  const updateComment = useCallback((paneId, commentId, text) => {
    setPanes(prev => prev.map(pane => {
      if (pane.id === paneId) {
        return {
          ...pane,
          comments: pane.comments.map(c =>
            c.id === commentId ? { ...c, text } : c
          )
        };
      }
      return pane;
    }));
  }, []);

  const removeComment = useCallback((paneId, commentId) => {
    setPanes(prev => prev.map(pane => {
      if (pane.id === paneId) {
        return { ...pane, comments: pane.comments.filter(c => c.id !== commentId) };
      }
      return pane;
    }));
  }, []);

  const saveData = async () => {
    // Check if running in browser mode (no electronAPI)
    if (!window.electronAPI) {
      saveToBrowser();
      return;
    }

    const data = { panes, version: '1.0' };

    // If no file path, save as
    if (!filePath) {
      return saveDataAs();
    }

    try {
      const result = await window.electronAPI.saveData({ filePath, content: data });
      if (result.success) {
        markAsSaved(result.filePath);
        showToast('บันทึกข้อมูลเรียบร้อยแล้ว', 'success');
      } else if (!result.canceled) {
        showToast('บันทึกข้อมูลไม่สำเร็จ: ' + result.error, 'error');
      }
    } catch (error) {
      showToast('บันทึกข้อมูลไม่สำเร็จ: ' + error.message, 'error');
    }
  };

  const saveDataAs = async () => {
    // Check if running in browser mode (no electronAPI)
    if (!window.electronAPI) {
      saveToBrowser();
      return;
    }

    const data = { panes, version: '1.0' };

    try {
      const result = await window.electronAPI.saveData({ filePath: null, content: data });
      if (result.success) {
        markAsSaved(result.filePath);
        showToast('บันทึกข้อมูลเรียบร้อยแล้ว', 'success');
      } else if (!result.canceled) {
        showToast('บันทึกข้อมูลไม่สำเร็จ: ' + result.error, 'error');
      }
    } catch (error) {
      showToast('บันทึกข้อมูลไม่สำเร็จ: ' + error.message, 'error');
    }
  };

  // Browser mode fallback - download as JSON file
  const saveToBrowser = () => {
    const data = { panes, version: '1.0' };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Mark as saved in browser mode too
    const savedFilePath = `${fileName}.json`;
    setLastSavedPanes(JSON.stringify(panes));
    setFilePath(savedFilePath);
    setFileName(savedFilePath);
    setHasUnsavedChanges(false);
    document.title = `${savedFilePath} - Text Compare App`;

    showToast('ดาวน์โหลดไฟล์แล้ว', 'success');
  };

  const confirmUnsavedChanges = async () => {
    if (!hasUnsavedChanges) return true;

    // Custom confirmation dialog
    const message = `มีการเปลี่ยนแปลงที่ยังไม่ได้บันทึกใน "${fileName}"\nต้องการบันทึกก่อนหรือไม่?`;

    if (confirm(message)) {
      await saveData();
    }
    return true;
  };

  const loadData = async () => {
    // Check if running in browser mode (no electronAPI)
    if (!window.electronAPI) {
      // Create file input for browser mode
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';
      input.onchange = async (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            try {
              const data = JSON.parse(event.target.result);
              if (data.panes && Array.isArray(data.panes)) {
                setPanes(data.panes);
                setFileName(file.name);
                setFilePath(file.name);
                setLastSavedPanes(JSON.stringify(data.panes));
                setHasUnsavedChanges(false);
                showToast('โหลดข้อมูลเรียบร้อยแล้ว', 'success');
              } else {
                showToast('รูปแบบไฟล์ไม่ถูกต้อง', 'error');
              }
            } catch (error) {
              showToast('โหลดข้อมูลไม่สำเร็จ: ' + error.message, 'error');
            }
          };
          reader.readAsText(file);
        }
      };
      input.click();
      return;
    }

    // Check for unsaved changes
    const shouldContinue = await confirmUnsavedChanges();
    if (!shouldContinue) return;

    try {
      const result = await window.electronAPI.loadData();
      if (result.success && result.data) {
        // Validate data structure
        if (result.data.panes && Array.isArray(result.data.panes)) {
          setPanes(result.data.panes);
          markAsSaved(result.filePath);
          showToast('โหลดข้อมูลเรียบร้อยแล้ว', 'success');
        } else {
          showToast('รูปแบบไฟล์ไม่ถูกต้อง', 'error');
        }
      } else if (!result.canceled && result.error) {
        showToast('โหลดข้อมูลไม่สำเร็จ: ' + result.error, 'error');
      }
    } catch (error) {
      showToast('โหลดข้อมูลไม่สำเร็จ: ' + error.message, 'error');
    }
  };

  const newFile = async () => {
    // Check for unsaved changes
    const shouldContinue = await confirmUnsavedChanges();
    if (!shouldContinue) return;

    setPanes(INITIAL_PANES);
    setFilePath(null);
    setFileName('Untitled');
    setLastSavedPanes(JSON.stringify(INITIAL_PANES));
    setHasUnsavedChanges(false);
    showToast('สร้างไฟล์ใหม่แล้ว', 'info');
  };

  const clearAll = async () => {
    if (confirm('ต้องการล้างข้อมูลทั้งหมดใช่หรือไม่?')) {
      setPanes(INITIAL_PANES);
      setFilePath(null);
      setFileName('Untitled');
      setLastSavedPanes(JSON.stringify(INITIAL_PANES));
      setHasUnsavedChanges(false);
      showToast('ล้างข้อมูลทั้งหมดแล้ว', 'info');
    }
  };

  const exportPane = async (pane) => {
    // Browser mode - download as text file
    if (!window.electronAPI) {
      const blob = new Blob([pane.content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${pane.title}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`ส่งออก "${pane.title}" แล้ว`, 'success');
      return;
    }

    try {
      const result = await window.electronAPI.saveText(pane.content);
      if (result.success) {
        showToast(`ส่งออก "${pane.title}" แล้ว`, 'success');
      } else if (!result.canceled) {
        showToast('ส่งออกไม่สำเร็จ: ' + result.error, 'error');
      }
    } catch (error) {
      showToast('ส่งออกไม่สำเร็จ: ' + error.message, 'error');
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <h1>📝 Text Compare App</h1>
          <div className="file-info">
            <span className={`file-name ${hasUnsavedChanges ? 'unsaved' : ''}`}>
              {fileName}
            </span>
            {hasUnsavedChanges && <span className="unsaved-indicator">● ยังไม่ได้บันทึก</span>}
          </div>
        </div>

        <div className="header-actions">
          <div className="color-selector">
            <span>สี Highlight:</span>
            {HIGHLIGHT_COLORS.map(color => (
              <button
                key={color.name}
                className={`color-btn ${selectedColor === color.name ? 'active' : ''}`}
                style={{ backgroundColor: color.value }}
                onClick={() => setSelectedColor(color.name)}
                title={color.label}
              />
            ))}
          </div>

          <div className="divider"></div>

          <button onClick={() => setShowComments(!showComments)} className="icon-btn" title="Toggle Comments">
            {showComments ? '📝' : '📋'}
          </button>

          <div className="divider"></div>

          <button onClick={newFile} className="btn btn-secondary" title="Ctrl+N">
            📄 ใหม่
          </button>
          <button onClick={saveData} className="btn btn-primary" title="Ctrl+S">
            💾 บันทึก
          </button>
          <button onClick={saveDataAs} className="btn btn-secondary" title="Ctrl+Shift+S">
            💾📎 บันทึกเป็น...
          </button>
          <button onClick={loadData} className="btn btn-secondary" title="Ctrl+O">
            📂 เปิด
          </button>
          <button onClick={clearAll} className="btn btn-danger" title="ล้างข้อมูลทั้งหมด">
            🗑️ ล้าง
          </button>
        </div>
      </header>

      <main className="app-main">
        <div className="panes-container">
          {panes.map((pane, index) => (
            <TextPane
              key={pane.id}
              pane={pane}
              index={index}
              isActive={activePaneId === pane.id}
              setActive={() => setActivePaneId(pane.id)}
              updateContent={updatePaneContent}
              updateTitle={updatePaneTitle}
              addHighlight={addHighlight}
              removeHighlight={removeHighlight}
              selectedColor={selectedColor}
              onExport={() => exportPane(pane)}
            />
          ))}
        </div>

        {showComments && (
          <CommentPanel
            panes={panes}
            addComment={addComment}
            updateComment={updateComment}
            removeComment={removeComment}
          />
        )}
      </main>

      {/* Toast notifications */}
      <div className="toast-container">
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
          />
        ))}
      </div>

      {/* Keyboard shortcuts help */}
      <div className="shortcuts-hint">
        <span className="shortcut">Ctrl+S: บันทึก</span>
        <span className="shortcut">Ctrl+O: เปิด</span>
        <span className="shortcut">Ctrl+N: ใหม่</span>
      </div>
    </div>
  );
}

export default App;
