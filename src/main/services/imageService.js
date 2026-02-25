import { app } from 'electron';
import { join } from 'path';
import fs from 'fs';
import sharp from 'sharp';

class ImageService {
  constructor() {
    this.uploadsDir = join(app.getPath('userData'), 'uploads');
    this.ensureUploadsDir();
  }

  ensureUploadsDir() {
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  async saveImage(imageData, oldImagePath = null) {
    if (!imageData) {
      throw new Error('Данные изображения не предоставлены');
    }
    // Удаляем старое изображение, если оно было загружено пользователем
    if (oldImagePath && oldImagePath.startsWith('uploads/')) {
      const oldFullPath = join(app.getPath('userData'), oldImagePath);
      if (fs.existsSync(oldFullPath)) {
        try {
          fs.unlinkSync(oldFullPath);
        } catch (err) {
          console.error('Ошибка удаления старого файла:', err);
        }
      }
    }

    // Создаем уникальное имя файла
    const fileName = `product_${Date.now()}.jpg`;
    const filePath = join(this.uploadsDir, fileName);
    const relativePath = `uploads/${fileName}`;

    // Конвертируем base64 в буфер
    const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    // Обрабатываем изображение: изменяем размер до 300x200
    await sharp(buffer)
      .resize(300, 200, {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 1 }
      })
      .jpeg({ quality: 90 })
      .toFile(filePath);

    return relativePath;
  }

  getImagePath(imagePath) {
    if (!imagePath) return null;
    
    // Если это загруженное изображение
    if (imagePath.startsWith('uploads/')) {
      const fullPath = join(app.getPath('userData'), imagePath);
      if (fs.existsSync(fullPath)) {
        return fullPath;
      }
    }
    
    return null;
  }

  deleteImage(imagePath) {
    if (!imagePath || !imagePath.startsWith('uploads/')) {
      return;
    }

    const fullPath = join(app.getPath('userData'), imagePath);
    if (fs.existsSync(fullPath)) {
      try {
        fs.unlinkSync(fullPath);
      } catch (err) {
        console.error('Ошибка удаления файла:', err);
      }
    }
  }
}

export default ImageService;

