declare module 'bpmn-js/lib/Modeler' {
  export interface ModelerOptions {
    container?: HTMLElement | string;
    propertiesPanel?: {
      parent: HTMLElement | string;
    };
    additionalModules?: any[];
    moddleExtensions?: Record<string, any>;
  }

  export interface SaveXMLResult {
    xml?: string;
    error?: Error;
  }

  export interface ImportXMLResult {
    warnings: string[];
  }

  export default class BpmnModeler {
    constructor(options?: ModelerOptions);
    importXML(xml: string): Promise<ImportXMLResult>;
    saveXML(options?: { format?: boolean }): Promise<SaveXMLResult>;
    get<T = any>(name: string): T;
    on(event: string, callback: (...args: any[]) => void): void;
    off(event: string, callback: (...args: any[]) => void): void;
    destroy(): void;
  }
}

declare module 'camunda-bpmn-js/lib/camunda-cloud/Modeler' {
  export interface ModelerOptions {
    container?: HTMLElement | string;
    propertiesPanel?: {
      parent: HTMLElement | string;
    };
    additionalModules?: any[];
    moddleExtensions?: Record<string, any>;
  }

  export interface SaveXMLResult {
    xml?: string;
    error?: Error;
  }

  export interface ImportXMLResult {
    warnings: string[];
  }

  export default class Modeler {
    constructor(options?: ModelerOptions);
    importXML(xml: string): Promise<ImportXMLResult>;
    saveXML(options?: { format?: boolean }): Promise<SaveXMLResult>;
    get<T = any>(name: string): T;
    on(event: string, callback: (...args: any[]) => void): void;
    off(event: string, callback: (...args: any[]) => void): void;
    destroy(): void;
  }
}

declare module 'bpmn-js-properties-panel' {
  export const BpmnPropertiesPanelModule: any;
  export const BpmnPropertiesProviderModule: any;
  export const ZeebePropertiesProviderModule: any;
  export const CamundaPlatformPropertiesProviderModule: any;
}

declare module 'zeebe-bpmn-moddle/resources/zeebe.json' {
  const content: Record<string, any>;
  export default content;
}

declare module 'camunda-bpmn-moddle/resources/camunda.json' {
  const content: Record<string, any>;
  export default content;
}

declare module 'camunda-bpmn-js/dist/assets/camunda-cloud-modeler.css' {
  const content: string;
  export default content;
}

declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}
