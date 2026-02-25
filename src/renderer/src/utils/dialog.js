// Утилита для работы с диалогами

export const showError = async (title, message) => {
  try {
    await window.api.showError(title, message);
  } catch (error) {
    console.error("Ошибка показа диалога:", error);
    alert(`${title}: ${message}`);
  }
};

export const showWarning = async (title, message) => {
  try {
    const result = await window.api.showDialog({
      type: "warning",
      title: title,
      message: message,
      buttons: ["OK"],
    });
    return result;
  } catch (error) {
    console.error("Ошибка показа диалога:", error);
    alert(`${title}: ${message}`);
    return { response: 0 };
  }
};

export const showInfo = async (title, message) => {
  try {
    const result = await window.api.showDialog({
      type: "info",
      title: title,
      message: message,
      buttons: ["OK"],
    });
    return result;
  } catch (error) {
    console.error("Ошибка показа диалога:", error);
    alert(`${title}: ${message}`);
    return { response: 0 };
  }
};

export const showConfirm = async (title, message) => {
  try {
    const result = await window.api.showDialog({
      type: "question",
      title: title,
      message: message,
      buttons: ["Да", "Нет"],
      defaultId: 1,
    });
    return result.response === 0; // 0 = Да, 1 = Нет
  } catch (error) {
    console.error("Ошибка показа диалога:", error);
    return confirm(`${title}: ${message}`);
  }
};
