import { dialog } from "electron";

// Регистрирует IPC-обработчики для стандартных диалогов Electron
export function setupDialogHandlers(ipcMain, mainWindow) {
  ipcMain.handle("dialog:showMessage", async (event, options) => {
    const result = await dialog.showMessageBox(mainWindow, {
      type: options.type || "info",
      title: options.title || "Сообщение",
      message: options.message || "",
      buttons: options.buttons || ["OK"],
      defaultId: 0,
    });
    return result;
  });

  ipcMain.handle("dialog:showError", async (event, title, content) => {
    await dialog.showErrorBox(title || "Ошибка", content || "");
  });

  ipcMain.handle("dialog:showOpenDialog", async (event, options) => {
    const result = await dialog.showOpenDialog(mainWindow, {
      ...options,
      filters: options.filters || [
        { name: "Images", extensions: ["jpg", "jpeg", "png", "gif"] },
      ],
    });
    return result;
  });
}
