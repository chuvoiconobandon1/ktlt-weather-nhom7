// Hàm lấy vị trí hiện tại của người dùng
export function getCurrentLocation() {
    return new Promise((resolve, reject) => {

        if (!navigator.geolocation) {
            reject(new Error("Trình duyệt không hỗ trợ định vị"));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    lat: position.coords.latitude,
                    lon: position.coords.longitude
                });
            },

            (error) => {
                if (error.code === 1) {
                    reject(new Error("Bạn đã từ chối quyền vị trí"));
                } else {
                    reject(new Error("Không thể lấy vị trí"));
                }
            },

            { timeout: 10000 }
        );
    });
}