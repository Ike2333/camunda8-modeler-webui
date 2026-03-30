import { useRef, useState, useCallback } from 'react';
import BpmnModeler, { type BpmnModelerRef } from '../BpmnModeler';
import Toolbar from '../Toolbar';
import XmlEditor from '../XmlEditor';
import './Layout.css';

export type ViewMode = 'canvas' | 'xml';

export default function Layout() {
  const modelerRef = useRef<BpmnModelerRef>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('canvas');
  const [xmlContent, setXmlContent] = useState<string>('');

  const handleModelerReady = () => {
    console.log('BPMN Modeler is ready');
  };

  const handleModelerError = (error: Error) => {
    console.error('BPMN Modeler error:', error);
  };

  const handleModelerChanged = () => {
    // 画布变化时，如果当前是 XML 视图则不自动同步
    // XML 内容在切换视图时同步
  };

  // 切换视图模式
  const handleViewModeChange = useCallback(async (mode: ViewMode) => {
    if (mode === viewMode) return;

    if (mode === 'xml') {
      // 从画布切换到 XML：导出当前画布内容
      try {
        const xml = await modelerRef.current?.exportXml();
        if (xml) {
          setXmlContent(xml);
        }
      } catch (err) {
        console.error('Failed to export XML:', err);
        alert('导出 XML 失败');
        return;
      }
    }
    // 从 XML 切换到画布：不自动应用，需要用户点击"应用更改"按钮
    
    setViewMode(mode);
  }, [viewMode]);

  // XML 编辑器内容变化
  const handleXmlChange = useCallback((xml: string) => {
    setXmlContent(xml);
  }, []);

  // 应用 XML 更改到画布
  const handleXmlApply = useCallback(async (xml: string) => {
    try {
      await modelerRef.current?.importXml(xml);
      setXmlContent(xml);
      // 切换回画布视图
      setViewMode('canvas');
    } catch (err) {
      console.error('Failed to import XML:', err);
      alert('XML 格式错误，无法应用到画布');
    }
  }, []);

  return (
    <div className="app-layout">
      <Toolbar 
        modelerRef={modelerRef} 
        viewMode={viewMode}
        onViewModeChange={handleViewModeChange}
      />
      <div className="app-content">
        {/* 画布视图 - 始终保持挂载以保留状态 */}
        <div className={`view-panel ${viewMode === 'canvas' ? 'active' : 'hidden'}`}>
          <BpmnModeler
            ref={modelerRef}
            onReady={handleModelerReady}
            onError={handleModelerError}
            onChanged={handleModelerChanged}
          />
        </div>
        
        {/* XML 视图 */}
        {viewMode === 'xml' && (
          <div className="view-panel active">
            <XmlEditor
              value={xmlContent}
              onChange={handleXmlChange}
              onApply={handleXmlApply}
            />
          </div>
        )}
      </div>
    </div>
  );
}
