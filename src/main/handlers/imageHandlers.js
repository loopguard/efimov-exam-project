import ImageService from "../services/imageService.js";

// Регистрирует IPC-обработчики для работы с изображениями товаров
export function setupImageHandlers(ipcMain, imageService) {
  ipcMain.handle(
    "image:save",
    async (event, imageData, oldImagePath = null) => {
      try {
        const path = await imageService.saveImage(imageData, oldImagePath);
        return { success: true, path };
      } catch (error) {
        console.error("Ошибка сохранения изображения:", error);
        return { success: false, message: "Ошибка при сохранении изображения" };
      }
    },
  );

  ipcMain.handle("image:getPath", async (event, imagePath) => {
    try {
      const fullPath = imageService.getImagePath(imagePath);
      if (fullPath) {
        return { success: true, path: fullPath };
      }
      return { success: false };
    } catch (error) {
      console.error("Ошибка получения пути к изображению:", error);
      return { success: false };
    }
  });
}
