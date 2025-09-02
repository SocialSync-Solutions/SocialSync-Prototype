import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Store operations
  store: {
    get: (key: string) => ipcRenderer.invoke('store-get', key),
    set: (key: string, value: any) => ipcRenderer.invoke('store-set', key, value),
    delete: (key: string) => ipcRenderer.invoke('store-delete', key),
    clear: () => ipcRenderer.invoke('store-clear')
  },
  
  // Camera permissions
  requestCameraPermission: () => ipcRenderer.invoke('request-camera-permission'),
  
  // API requests (to avoid CORS)
  apiRequest: (options: {
    url: string;
    method: string;
    data?: any;
    headers?: Record<string, string>;
  }) => ipcRenderer.invoke('api-request', options),
  
  // Navigation events
  onNavigate: (callback: (route: string) => void) => {
    ipcRenderer.on('navigate', (_, route) => callback(route));
  },
  
  // Platform info
  platform: process.platform,
  
  // App version
  version: process.env.npm_package_version || '1.0.0'
});

// Type definitions for TypeScript
declare global {
  interface Window {
    electronAPI: {
      store: {
        get: (key: string) => Promise<any>;
        set: (key: string, value: any) => Promise<void>;
        delete: (key: string) => Promise<void>;
        clear: () => Promise<void>;
      };
      requestCameraPermission: () => Promise<boolean>;
      apiRequest: (options: {
        url: string;
        method: string;
        data?: any;
        headers?: Record<string, string>;
      }) => Promise<{ status: number; data: any }>;
      onNavigate: (callback: (route: string) => void) => void;
      platform: NodeJS.Platform;
      version: string;
    };
  }
}