import { session } from 'electron'

// Electron allows everything by default, and the app needs none of it.
export const denyPermissions = () => {
  session.defaultSession.setPermissionCheckHandler(() => false)
  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false))
}
