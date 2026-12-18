// Hiển thị trạng thái đang tải
export function showLoading() {
    document.getElementById("loading").hidden = false;
}

// Ẩn trạng thái đang tải
export function hideLoading() {
    document.getElementById("loading").hidden = true;
}

// Hiển thị lỗi
export function showError(message) {
    const error = document.getElementById("error-message");

    error.textContent = message;
    error.hidden = false;
}

// Ẩn thông báo lỗi
export function hideError() {
    document.getElementById("error-message").hidden = true;
}
