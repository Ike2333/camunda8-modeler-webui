import { useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react';
import CamundaModeler from 'camunda-bpmn-js/lib/camunda-cloud/Modeler';
import { EMPTY_BPMN_DIAGRAM, exportXml, importXml } from '../../utils/bpmn';

// camunda-bpmn-js 已经包含了所有必要的样式
import 'camunda-bpmn-js/dist/assets/camunda-cloud-modeler.css';

export interface BpmnModelerRef {
  getModeler: () => CamundaModeler | null;
  exportXml: () => Promise<string>;
  importXml: (xml: string) => Promise<void>;
  createNewDiagram: () => Promise<void>;
  undo: () => void;
  redo: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  zoomFit: () => void;
  zoomReset: () => void;
}

interface BpmnModelerProps {
  onReady?: (modeler: CamundaModeler) => void;
  onError?: (error: Error) => void;
  onChanged?: () => void;
}

const BpmnModelerComponent = forwardRef<BpmnModelerRef, BpmnModelerProps>(
  ({ onReady, onError, onChanged }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const propertiesPanelRef = useRef<HTMLDivElement>(null);
    const modelerRef = useRef<CamundaModeler | null>(null);

    // 使用 ref 存储回调，避免 useEffect 重复执行
    const callbacksRef = useRef({ onReady, onError, onChanged });
    callbacksRef.current = { onReady, onError, onChanged };

    // 初始化建模器 - 只执行一次
    useEffect(() => {
      if (!containerRef.current || !propertiesPanelRef.current) return;
      if (modelerRef.current) return; // 防止重复初始化

      const modeler = new CamundaModeler({
        container: containerRef.current,
        propertiesPanel: {
          parent: propertiesPanelRef.current,
        },
      });

      modelerRef.current = modeler;

      // 加载默认图表
      modeler
        .importXML(EMPTY_BPMN_DIAGRAM)
        .then(() => {
          const canvas = modeler.get('canvas') as any;
          canvas.zoom('fit-viewport');
          callbacksRef.current.onReady?.(modeler);
        })
        .catch((err: Error) => {
          console.error('Failed to load diagram:', err);
          callbacksRef.current.onError?.(err);
        });

      // 监听变化事件
      modeler.on('commandStack.changed', () => {
        callbacksRef.current.onChanged?.();
      });

      return () => {
        modeler.destroy();
        modelerRef.current = null;
      };
    }, []);

    // 导出方法
    const handleExportXml = useCallback(async () => {
      if (!modelerRef.current) {
        throw new Error('Modeler not initialized');
      }
      return exportXml(modelerRef.current as any);
    }, []);

    const handleImportXml = useCallback(async (xml: string) => {
      if (!modelerRef.current) {
        throw new Error('Modeler not initialized');
      }
      await importXml(modelerRef.current as any, xml);
      const canvas = modelerRef.current.get('canvas') as any;
      canvas.zoom('fit-viewport');
    }, []);

    const handleCreateNewDiagram = useCallback(async () => {
      if (!modelerRef.current) {
        throw new Error('Modeler not initialized');
      }
      await modelerRef.current.importXML(EMPTY_BPMN_DIAGRAM);
      const canvas = modelerRef.current.get('canvas') as any;
      canvas.zoom('fit-viewport');
    }, []);

    const handleUndo = useCallback(() => {
      if (!modelerRef.current) return;
      const commandStack = modelerRef.current.get('commandStack') as any;
      commandStack.undo();
    }, []);

    const handleRedo = useCallback(() => {
      if (!modelerRef.current) return;
      const commandStack = modelerRef.current.get('commandStack') as any;
      commandStack.redo();
    }, []);

    const handleZoomIn = useCallback(() => {
      if (!modelerRef.current) return;
      const canvas = modelerRef.current.get('canvas') as any;
      canvas.zoom(canvas.zoom() * 1.2);
    }, []);

    const handleZoomOut = useCallback(() => {
      if (!modelerRef.current) return;
      const canvas = modelerRef.current.get('canvas') as any;
      canvas.zoom(canvas.zoom() / 1.2);
    }, []);

    const handleZoomFit = useCallback(() => {
      if (!modelerRef.current) return;
      const canvas = modelerRef.current.get('canvas') as any;
      canvas.zoom('fit-viewport');
    }, []);

    const handleZoomReset = useCallback(() => {
      if (!modelerRef.current) return;
      const canvas = modelerRef.current.get('canvas') as any;
      canvas.zoom(1);
    }, []);

    // 暴露方法给父组件
    useImperativeHandle(ref, () => ({
      getModeler: () => modelerRef.current,
      exportXml: handleExportXml,
      importXml: handleImportXml,
      createNewDiagram: handleCreateNewDiagram,
      undo: handleUndo,
      redo: handleRedo,
      zoomIn: handleZoomIn,
      zoomOut: handleZoomOut,
      zoomFit: handleZoomFit,
      zoomReset: handleZoomReset,
    }));

    return (
      <div className="bpmn-modeler-wrapper">
        <div ref={containerRef} className="bpmn-canvas" />
        <div ref={propertiesPanelRef} className="bpmn-properties-panel" />
      </div>
    );
  }
);

BpmnModelerComponent.displayName = 'BpmnModeler';

export default BpmnModelerComponent;
