import { contextBridge, ipcRenderer } from "electron";
import { electronAPI } from "@electron-toolkit/preload";

const api = {
  auth: (login, password) => ipcRenderer.invoke("db:auth", login, password),
  getProducts: (filters) => ipcRenderer.invoke("db:getProducts", filters),
  getProductCategories: () => ipcRenderer.invoke("db:getProductCategories"),
  getBikeTypes: () => ipcRenderer.invoke("db:getBikeTypes"),
  getBrands: () => ipcRenderer.invoke("db:getBrands"),
  getOrders: (userId, filters) =>
    ipcRenderer.invoke("db:getOrders", userId, filters),
  getOrderById: (orderId) => ipcRenderer.invoke("db:getOrderById", orderId),
  getNextOrderNumber: () => ipcRenderer.invoke("db:getNextOrderNumber"),
  getPickupPoints: () => ipcRenderer.invoke("db:getPickupPoints"),
  getOrderStatuses: () => ipcRenderer.invoke("db:getOrderStatuses"),
  addOrder: (orderData) => ipcRenderer.invoke("db:addOrder", orderData),
  updateOrder: (orderId, orderData) =>
    ipcRenderer.invoke("db:updateOrder", orderId, orderData),
  deleteOrder: (orderId) => ipcRenderer.invoke("db:deleteOrder", orderId),
  getOrderItems: (orderId) => ipcRenderer.invoke("db:getOrderItems", orderId),
  getProductById: (productId) =>
    ipcRenderer.invoke("db:getProductById", productId),
  getNextProductId: () => ipcRenderer.invoke("db:getNextProductId"),
  checkProductInOrders: (productId) =>
    ipcRenderer.invoke("db:checkProductInOrders", productId),
  addProduct: (productData) => ipcRenderer.invoke("db:addProduct", productData),
  updateProduct: (productId, productData) =>
    ipcRenderer.invoke("db:updateProduct", productId, productData),
  deleteProduct: (productId) =>
    ipcRenderer.invoke("db:deleteProduct", productId),
  saveImage: (imageData, oldImagePath) =>
    ipcRenderer.invoke("image:save", imageData, oldImagePath),
  getImagePath: (imagePath) => ipcRenderer.invoke("image:getPath", imagePath),
  showDialog: (options) => ipcRenderer.invoke("dialog:showMessage", options),
  showError: (title, content) =>
    ipcRenderer.invoke("dialog:showError", title, content),
  showOpenDialog: (options) =>
    ipcRenderer.invoke("dialog:showOpenDialog", options),
};

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld("electron", electronAPI);
    contextBridge.exposeInMainWorld("api", api);
  } catch (error) {
    console.error(error);
  }
} else {
  window.electron = electronAPI;
  window.api = api;
}
