const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopStorage', {
  load: () => ipcRenderer.invoke('desktop-data:load'),
  save: (data) => ipcRenderer.invoke('desktop-data:save', data)
});
