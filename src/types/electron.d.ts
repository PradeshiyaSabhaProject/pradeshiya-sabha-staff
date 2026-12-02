export interface ElectronAPI {
  isElectron: boolean
  platform: string
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI
  }
}

