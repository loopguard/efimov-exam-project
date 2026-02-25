import { app, shell, BrowserWindow, ipcMain } from 'electron';
import { join } from 'path';
import { electronApp, optimizer, is } from '@electron-toolkit/utils';
import icon from '../../resources/images/Icon.JPG?asset';

import connectDB from '@database/db.js';
import DbService from './services/dbService.js';
import ImageService from './services/imageService.js';
import { setupDbHandlers } from './handlers/dbHandlers.js';
import { setupImageHandlers } from './handlers/imageHandlers.js';
import { setupDialogHandlers } from './handlers/dialogHandlers.js';

let dbClient = null;
let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: false,
    autoHideMenuBar: true,
    icon: icon,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  });

  mainWindow.on('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url);
    return { action: 'deny' };
  });

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL']);
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }
}

app.whenReady().then(async () => {
  electronApp.setAppUserModelId('com.electron');

  try {
    // Подключаемся к базе данных
    dbClient = await connectDB();
    
    // Инициализируем сервисы
    const dbService = new DbService(dbClient);
    const imageService = new ImageService();

    // Настраиваем IPC обработчики
    setupDbHandlers(ipcMain, dbService, imageService);
    setupImageHandlers(ipcMain, imageService);
    
    // Создаем окно перед настройкой диалоговых обработчиков
    createWindow();
    
    // Настраиваем диалоговые обработчики после создания окна
    setupDialogHandlers(ipcMain, mainWindow);

    app.on('browser-window-created', (_, window) => {
      optimizer.watchWindowShortcuts(window);
    });
  } catch (error) {
    console.error('Ошибка инициализации приложения:', error);
    app.quit();
  }
});

app.on('activate', function () {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Закрываем соединение с БД при выходе из приложения
app.on('before-quit', async () => {
  if (dbClient) {
    try {
      await dbClient.end();
      console.log('Соединение с базой данных закрыто');
    } catch (error) {
      console.error('Ошибка при закрытии соединения с БД:', error);
    }
  }
});
