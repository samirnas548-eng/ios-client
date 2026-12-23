const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopStorage', {
  isElectron: true,
  load: () => ipcRenderer.invoke('desktop-data:load'),
  save: (data) => ipcRenderer.invoke('desktop-data:save', data),
  openExternal: (url) => ipcRenderer.invoke('browser:open-external', url),
  onDownloadStatus: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('download:status', listener);
    return () => ipcRenderer.removeListener('download:status', listener);
  }
});
