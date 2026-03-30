import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// 过滤 camunda-bpmn-js 库内部的 deprecated API 警告
const filterDeprecatedWarning = (args: unknown[]): boolean => {
  const message = args[0];
  if (typeof message === 'object' && message instanceof Error) {
    if (message.message?.includes('ContextPad#getPad is deprecated')) {
      return true;
    }
  }
  if (typeof message === 'string' && message.includes('ContextPad#getPad is deprecated')) {
    return true;
  }
  return false;
};

const originalWarn = console.warn;
console.warn = (...args: unknown[]) => {
  if (filterDeprecatedWarning(args)) return;
  originalWarn.apply(console, args);
};

const originalError = console.error;
console.error = (...args: unknown[]) => {
  if (filterDeprecatedWarning(args)) return;
  originalError.apply(console, args);
};

createRoot(document.getElementById('root')!).render(<App />)
