import { useRef, useState, useEffect, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import type { OnMount, OnChange } from '@monaco-editor/react';
import './XmlEditor.css';

type EditorInstance = Parameters<OnMount>[0];

interface XmlEditorProps {
  value: string;
  onChange: (xml: string) => void;
  onApply: (xml: string) => void;
}

export default function XmlEditor({ value, onChange, onApply }: XmlEditorProps) {
  const editorRef = useRef<EditorInstance | null>(null);
  const [localValue, setLocalValue] = useState(value);
  const [hasChanges, setHasChanges] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 当外部 value 变化时更新本地值
  useEffect(() => {
    setLocalValue(value);
    setHasChanges(false);
    setError(null);
  }, [value]);

  // 验证 XML 格式
  const validateXml = useCallback((xml: string): string | null => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(xml, 'application/xml');
      const parseError = doc.querySelector('parsererror');
      if (parseError) {
        return 'XML 格式错误';
      }
      return null;
    } catch {
      return 'XML 解析失败';
    }
  }, []);

  const handleEditorMount: OnMount = (editor) => {
    editorRef.current = editor;
    
    // 配置编辑器
    editor.updateOptions({
      minimap: { enabled: true },
      scrollBeyondLastLine: false,
      wordWrap: 'on',
      automaticLayout: true,
    });
  };

  const handleEditorChange: OnChange = (newValue) => {
    if (newValue === undefined) return;
    
    setLocalValue(newValue);
    setHasChanges(newValue !== value);
    onChange(newValue);
    
    // 验证 XML
    const validationError = validateXml(newValue);
    setError(validationError);
  };

  const handleApply = useCallback(() => {
    if (error) {
      alert('请先修复 XML 格式错误');
      return;
    }
    onApply(localValue);
    setHasChanges(false);
  }, [localValue, error, onApply]);

  const handleFormat = useCallback(() => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(localValue, 'application/xml');
      const parseError = doc.querySelector('parsererror');
      if (parseError) {
        alert('无法格式化：XML 格式错误');
        return;
      }
      
      // 使用编辑器内置格式化
      editorRef.current?.getAction('editor.action.formatDocument')?.run();
    } catch {
      alert('格式化失败');
    }
  }, [localValue]);

  return (
    <div className="xml-editor">
      <div className="xml-editor-toolbar">
        <div className="xml-editor-status">
          <span className="xml-editor-title">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z"/>
            </svg>
            XML 源码
          </span>
          {hasChanges && <span className="xml-status-changed">已修改</span>}
          {error && <span className="xml-status-error">{error}</span>}
        </div>
        <div className="xml-editor-actions">
          <button 
            className="xml-btn" 
            onClick={handleFormat}
            title="格式化 XML (Alt+Shift+F)"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
              <path d="M3 21h18v-2H3v2zm0-4h18v-2H3v2zm0-4h18v-2H3v2zm0-4h18V7H3v2zm0-6v2h18V3H3z"/>
            </svg>
            格式化
          </button>
          <button 
            className="xml-btn xml-btn-primary" 
            onClick={handleApply}
            disabled={!hasChanges || !!error}
            title="应用更改到画布"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
            </svg>
            应用更改
          </button>
        </div>
      </div>
      <div className="xml-editor-container">
        <Editor
          height="100%"
          defaultLanguage="xml"
          theme="vs-dark"
          value={localValue}
          onChange={handleEditorChange}
          onMount={handleEditorMount}
          options={{
            fontSize: 13,
            lineNumbers: 'on',
            renderLineHighlight: 'all',
            scrollBeyondLastLine: false,
            minimap: { enabled: true },
            folding: true,
            foldingStrategy: 'indentation',
            automaticLayout: true,
            wordWrap: 'on',
            tabSize: 2,
            insertSpaces: true,
            formatOnPaste: true,
            bracketPairColorization: { enabled: true },
            guides: {
              bracketPairs: true,
              indentation: true,
            },
            scrollbar: {
              verticalScrollbarSize: 10,
              horizontalScrollbarSize: 10,
            },
          }}
          loading={
            <div className="xml-editor-loading">
              <div className="xml-loading-spinner" />
              <span>加载编辑器...</span>
            </div>
          }
        />
      </div>
    </div>
  );
}
