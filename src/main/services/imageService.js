import { app } from "electron";
import { join } from "path";
import fs from "fs";
import sharp from "sharp";

class ImageService {
  constructor() {
    this.uploadsDir = join(app.getPath("userData"), "uploads");
    this.ensureUploadsDir();
  }

  ensureUploadsDir() {
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  async saveImage(imageData, oldImagePath = null) {
    if (!imageData) {
      throw new Error("Данные изображения не предоставлены");
    }

    if (oldImagePath && oldImagePath.startsWith("uploads/")) {
      const oldFullPath = join(app.getPath("userData"), oldImagePath);
      if (fs.existsSync(oldFullPath)) {
        try {
          fs.unlinkSync(oldFullPath);
        } catch (err) {
          console.error("Ошибка удаления старого файла:", err);
        }
      }
    }

    const fileName = `product_${Date.now()}.jpg`;
    const filePath = join(this.uploadsDir, fileName);
    const relativePath = `uploads/${fileName}`;

    const base64Data = imageData.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");

    await sharp(buffer)
      .resize(300, 200, {
        fit: "contain",
        background: { r: 255, g: 255, b: 255, alpha: 1 },
      })
      .jpeg({ quality: 90 })
      .toFile(filePath);

    return relativePath;
  }

  getImagePath(imagePath) {
    if (!imagePath) return null;

    if (imagePath.startsWith("uploads/")) {
      const fullPath = join(app.getPath("userData"), imagePath);
      if (fs.existsSync(fullPath)) {
        return fullPath;
      }
    }

    return null;
  }

  deleteImage(imagePath) {
    if (!imagePath || !imagePath.startsWith("uploads/")) {
      return;
    }

    const fullPath = join(app.getPath("userData"), imagePath);
    if (fs.existsSync(fullPath)) {
      try {
        fs.unlinkSync(fullPath);
      } catch (err) {
        console.error("Ошибка удаления файла:", err);
      }
    }
  }
}

export default ImageService;
