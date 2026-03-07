/**
 * =======================================================================
 * FARM EMPIRE PRO 2026 - CORE ENGINE (HỆ THỐNG TRUNG TÂM)
 * Quản lý: Tiền, Cấp độ, Lưu trữ, Giao diện chính, Hệ thống Modal.
 * =======================================================================
 */

// 1. KHỞI TẠO DỮ LIỆU NGƯỜI DÙNG (TỰ ĐỘNG LOAD TỪ TRÌNH DUYỆT)
let user = JSON.parse(localStorage.getItem('farm_pro_2026')) || {
    name: "Nông dân Pro",
    money: 1000,
    lv: 1,
    xp: 0,
    activeSeed: 'corn',
    // 9 ô đất mặc định
    plots: Array(9).fill(null).map(() => ({ status: 'empty', type: null, timer: 0 })),
    // Kho hàng
    inv: { corn: 0, tomato: 0, egg: 0, milk: 0, popcorn: 0, sauce: 0, bread: 0 },
    // Danh sách máy móc đã xây
    machines: [],
    // Danh sách vật nuôi đã mua
    animals: [],
    // Hệ thống nhiệm vụ
    quest: { id: 1, current: 0, target: 5, type: 'plant' }
};

// 2. HÀM CHẠY GAME CHÍNH (TICK ENGINE)
function gameLoop() {
    // Chạy logic cây trồng
    if (typeof updateCropsLogic === "function") updateCropsLogic();
    // Chạy logic máy móc (Xây dựng)
    if (typeof updateMachinesLogic === "function") updateMachinesLogic();
    // Chạy logic vật nuôi
    if (typeof updateAnimalsLogic === "function") updateAnimalsLogic();

    updateUI();
}

// 3. CẬP NHẬT GIAO DIỆN (UI) CỰC CHI TIẾT
function updateUI() {
    document.getElementById('user-money').innerText = user.money.toLocaleString();
    document.getElementById('user-lv').innerText = user.lv;
    
    // Thanh kinh nghiệm (XP)
    const xpNeed = user.lv * 1000;
    const percent = (user.xp / xpNeed) * 100;
    document.getElementById('lv-fill').style.width = percent + "%";

    // Cập nhật nhiệm vụ
    updateQuestUI();
    
    // Tự động lưu game mỗi 5 giây
    if(Date.now() % 5000 < 1000) saveGameData();
}

function updateQuestUI() {
    const qTitle = document.getElementById('quest-title');
    const qDesc = document.getElementById('quest-desc');
    const qProg = document.getElementById('quest-progress');

    if (user.quest.id === 1) {
        qDesc.innerText = "Trồng và thu hoạch Ngô";
        qProg.innerText = `(${user.quest.current}/${user.quest.target})`;
    } else if (user.quest.id === 2) {
        qDesc.innerText = "Xây dựng Máy nổ bắp (Trong mục Xây dựng)";
        qProg.innerText = `(${user.machines.length}/1)`;
    }
}

// 4. HỆ THỐNG CỬA SỔ (MODAL SYSTEM)
function openMenu(type) {
    const overlay = document.getElementById('modal-overlay');
    const title = document.getElementById('modal-title');
    const content = document.getElementById('modal-content');
    
    overlay.classList.remove('modal-hide');
    
    if (type === 'shop') {
        title.innerText = "🛒 CỬA HÀNG HẠT GIỐNG";
        renderShop(content);
    } else if (type === 'build') {
        title.innerText = "⚒️ XÂY DỰNG NHÀ MÁY & CHUỒNG";
        renderBuildMenu(content);
    } else if (type === 'bag') {
        title.innerText = "🎒 KHO HÀNG CỦA BẠN";
        renderInventory(content);
    }
}

function closeMenu() {
    document.getElementById('modal-overlay').classList.add('modal-hide');
}

// 5. QUẢN LÝ LƯU TRỮ (LOCALSTORAGE)
function saveGameData() {
    localStorage.setItem('farm_pro_2026', JSON.stringify(user));
    console.log("Game Saved!");
}

// 6. KIỂM TRA LÊN CẤP
function checkLevelUp() {
    const xpNeed = user.lv * 1000;
    if (user.xp >= xpNeed) {
        user.lv++;
        user.xp = 0;
        alert("🎉 CHÚC MỪNG! Bạn đã lên cấp " + user.lv);
    }
}

// KHỞI CHẠY ENGINE
setInterval(gameLoop, 1000);
updateUI();
