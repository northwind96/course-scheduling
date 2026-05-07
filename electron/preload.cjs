const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('desktopStore', {
  load: () => ipcRenderer.invoke('storage:load'),
  save: (payload) => ipcRenderer.invoke('storage:save', payload),
})
