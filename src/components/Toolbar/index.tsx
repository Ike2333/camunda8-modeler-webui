import { useRef, type ChangeEvent } from 'react';
import type { BpmnModelerRef } from '../BpmnModeler';
import type { ViewMode } from '../Layout';
import { downloadXml, loadFromFile } from '../../utils/bpmn';
import './Toolbar.css';

interface ToolbarProps {
  modelerRef: React.RefObject<BpmnModelerRef | null>;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

export default function Toolbar({ modelerRef, viewMode, onViewModeChange }: ToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleNew = async () => {
    if (confirm('确定要创建新流程图吗？当前未保存的更改将丢失。')) {
      await modelerRef.current?.createNewDiagram();
    }
  };

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const xml = await loadFromFile(file);
      await modelerRef.current?.importXml(xml);
    } catch (err) {
      console.error('Failed to import file:', err);
      alert('导入文件失败，请确保是有效的 BPMN 文件。');
    }

    // 重置文件输入
    e.target.value = '';
  };

  const handleExport = async () => {
    try {
      const xml = await modelerRef.current?.exportXml();
      if (xml) {
        downloadXml(xml, 'diagram.bpmn');
      }
    } catch (err) {
      console.error('Failed to export:', err);
      alert('导出失败，请重试。');
    }
  };

  const handleUndo = () => {
    modelerRef.current?.undo();
  };

  const handleRedo = () => {
    modelerRef.current?.redo();
  };

  const handleZoomIn = () => {
    modelerRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    modelerRef.current?.zoomOut();
  };

  const handleZoomFit = () => {
    modelerRef.current?.zoomFit();
  };

  const handleZoomReset = () => {
    modelerRef.current?.zoomReset();
  };

  const handleToggleView = () => {
    onViewModeChange(viewMode === 'canvas' ? 'xml' : 'canvas');
  };

  return (
    <div className="toolbar">
      <div className="toolbar-group">
        <button className="toolbar-btn" onClick={handleNew} title="新建流程图">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm4 18H6V4h7v5h5v11z"/>
            <path d="M12 11h-2v3H7v2h3v3h2v-3h3v-2h-3z"/>
          </svg>
          <span>新建</span>
        </button>
        <button className="toolbar-btn" onClick={handleImport} title="导入 BPMN 文件">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z"/>
          </svg>
          <span>导入</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".bpmn,.xml"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <button className="toolbar-btn" onClick={handleExport} title="导出 BPMN 文件">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
          </svg>
          <span>导出</span>
        </button>
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-group">
        <button className="toolbar-btn" onClick={handleUndo} title="撤销 (Ctrl+Z)" disabled={viewMode === 'xml'}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z"/>
          </svg>
          <span>撤销</span>
        </button>
        <button className="toolbar-btn" onClick={handleRedo} title="重做 (Ctrl+Y)" disabled={viewMode === 'xml'}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M18.4 10.6C16.55 8.99 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16c1.05-3.19 4.05-5.5 7.6-5.5 1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z"/>
          </svg>
          <span>重做</span>
        </button>
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-group">
        <button className="toolbar-btn" onClick={handleZoomIn} title="放大" disabled={viewMode === 'xml'}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
            <path d="M12 10h-2v2H8v-2H6V8h2V6h2v2h2v2z"/>
          </svg>
          <span>放大</span>
        </button>
        <button className="toolbar-btn" onClick={handleZoomOut} title="缩小" disabled={viewMode === 'xml'}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
            <path d="M6 8h6v2H6V8z"/>
          </svg>
          <span>缩小</span>
        </button>
        <button className="toolbar-btn" onClick={handleZoomFit} title="适应画布" disabled={viewMode === 'xml'}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M3 5v4h2V5h4V3H5c-1.1 0-2 .9-2 2zm2 10H3v4c0 1.1.9 2 2 2h4v-2H5v-4zm14 4h-4v2h4c1.1 0 2-.9 2-2v-4h-2v4zm0-16h-4v2h4v4h2V5c0-1.1-.9-2-2-2z"/>
          </svg>
          <span>适应</span>
        </button>
        <button className="toolbar-btn" onClick={handleZoomReset} title="重置缩放 (100%)" disabled={viewMode === 'xml'}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.79 1.49 2.69 3.66 3.21 1.95.46 2.34 1.15 2.34 1.87 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.2-1.9-2.96-3.66-3.42z"/>
          </svg>
          <span>100%</span>
        </button>
      </div>

      <div className="toolbar-divider" />

      {/* 视图切换按钮 */}
      <div className="toolbar-group">
        <button 
          className={`toolbar-btn toolbar-btn-toggle ${viewMode === 'xml' ? 'active' : ''}`}
          onClick={handleToggleView} 
          title={viewMode === 'canvas' ? '切换到 XML 视图' : '切换到画布视图'}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z"/>
          </svg>
          <span>{viewMode === 'canvas' ? 'XML' : '画布'}</span>
        </button>
      </div>

      <div className="toolbar-spacer" />

      <div className="toolbar-brand">
        Camunda 8 BPMN Web Modeler
      </div>
    </div>
  );
}
