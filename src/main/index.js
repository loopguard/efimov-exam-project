import { app, shell, BrowserWindow, ipcMain } from "electron";
import { join } from "path";
import { electronApp, optimizer, is } from "@electron-toolkit/utils";
import icon from "../resources/images/icon.png?asset";

import connectDB from "@database/db.js";
import DbService from "./services/dbService.js";
import ImageService from "./services/imageService.js";
import { setupDbHandlers } from "./handlers/dbHandlers.js";
import { setupImageHandlers } from "./handlers/imageHandlers.js";
import { setupDialogHandlers } from "./handlers/dialogHandlers.js";

let dbClient = null;
let mainWindow = null;

// Создаёт главное окно приложения и настраивает его поведение
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: false,
    autoHideMenuBar: true,
    icon,
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      sandbox: false,
    },
  });

  mainWindow.on("ready-to-show", () => {
    mainWindow.show();
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url);
    return { action: "deny" };
  });

  if (is.dev && process.env["ELECTRON_RENDERER_URL"]) {
    mainWindow.loadURL(process.env["ELECTRON_RENDERER_URL"]);
  } else {
    mainWindow.loadFile(join(__dirname, "../renderer/index.html"));
  }
}

// Инициализирует подключение к БД, сервисы и IPC-обработчики
async function initApp() {
  electronApp.setAppUserModelId("com.electron");

  try {
    dbClient = await connectDB();

    const dbService = new DbService(dbClient);
    const imageService = new ImageService();

    setupDbHandlers(ipcMain, dbService, imageService);
    setupImageHandlers(ipcMain, imageService);

    createWindow();
    setupDialogHandlers(ipcMain, mainWindow);

    app.on("browser-window-created", (_, window) => {
      optimizer.watchWindowShortcuts(window);
    });
  } catch (error) {
    console.error("Ошибка инициализации приложения:", error);
    app.quit();
  }
}

app.whenReady().then(() => {
  initApp();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// Закрываем соединение с БД при выходе из приложения
app.on("before-quit", async () => {
  if (dbClient) {
    try {
      await dbClient.end();
      console.log("Соединение с базой данных закрыто");
    } catch (error) {
      console.error("Ошибка при закрытии соединения с БД:", error);
    }
  }
});
