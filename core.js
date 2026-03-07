/**
 * =======================================================================
 * FARM EMPIRE PRO 2026 - CORE ENGINE (V4.0)
 * Quản lý: Đăng nhập, Chuyển vùng, Level Up, Lưu trữ dữ liệu.
 * =======================================================================
 */

// 1. KHỞI TẠO DỮ LIỆU NGƯỜI DÙNG
let user = JSON.parse(localStorage.getItem('farm_pro_2026')) || {
    name: "", // Sẽ nhập khi đăng nhập
    money: 1000,
    lv: 1,
    xp: 0,
    lastLogin: "",
    activeSeed: 'corn',
    plots: Array(9).fill(null).map(() => ({ status: 'empty', type: null, timer: 0 })),
    inv: { corn: 0, tomato: 0, egg: 0, milk: 0, popcorn: 0, sauce: 0, bread: 0, meat: 0, wool: 0, cheese: 0 },
    machines: [],
    animals: [],
    quest: { id: 1, current: 0, target: 5, type: 'plant' }
};

// 2. HỆ THỐNG ĐĂNG NHẬP (LẦN ĐẦU VÀO GAME)
function showLogin() {
    if (user.name && user.name !== "") {
        document.getElementById('player-name').innerText = user.name;
        return; 
    }

    const overlay = document.getElementById('modal-overlay');
    const content = document.getElementById('modal-content');
    const title = document.getElementById('modal-title');

    title.innerText = "👋 CHÀO MỪNG NÔNG DÂN!";
    overlay.classList.remove('modal-hide');

    content.innerHTML = `
        <div class="login-box">
            <p>Hãy đặt tên cho trang trại của bạn:</p>
            <input type="text" id="username-input" class="login-input" placeholder="Ví dụ: Nông Trại Vui Vẻ...">
            <button class="btn-action" style="width:100%" onclick="doLogin()">VÀO GAME</button>
        </div>
    `;
}

function doLogin() {
    const inputName = document.getElementById('username-input').value;
    if (inputName.trim().length >= 2) {
        user.name = inputName;
        document.getElementById('player-name').innerText = user.name;
        closeMenu();
        saveGameData();
        alert(`Chào mừng ${user.name} đã gia nhập cộng đồng nông dân!`);
    } else {
        alert("Tên ngắn quá, hãy đặt tên từ 2 ký tự trở lên nhé!");
    }
}

// 3. HỆ THỐNG CHUYỂN KHU VỰC (3 KHU NHỎ)
function switchZone(zoneId, btnElement) {
    // Ẩn tất cả các khu vực
    document.querySelectorAll('.zone-content').forEach(z => z.classList.remove('active'));
    // Bỏ active tất cả các nút sub-item
    document.querySelectorAll('.sub-item').forEach(b => b.classList.remove('active'));

    // Hiện khu vực được chọn
    document.getElementById(`zone-${zoneId}`).classList.add('active');
    // Active nút bấm hiện tại
    btnElement.classList.add('active');
}

// 4. CẬP NHẬT GIAO DIỆN (UI) & LEVEL
function updateUI() {
    // Tiền và Level cơ bản
    document.getElementById('user-money').innerText = user.money.toLocaleString();
    document.getElementById('user-lv').innerText = user.lv;
    document.getElementById('player-name').innerText = user.name || "Nông dân";

    // Thanh Level Chi tiết
    const xpNeed = user.lv * 200; // Công thức: Level 1 cần 200XP, Level 2 cần 400XP...
    const percent = (user.xp / xpNeed) * 100;
    
    const lvFillDetail = document.getElementById('lv-fill-detail');
    const lvText = document.getElementById('lv-text');
    
    if(lvFillDetail) lvFillDetail.style.width = percent + "%";
    if(lvText) lvText.innerText = `${Math.floor(user.xp)}/${xpNeed} XP`;

    updateQuestUI();
    saveGameData(); 
}

function checkLevelUp() {
    const xpNeed = user.lv * 200;
    if (user.xp >= xpNeed) {
        user.xp -= xpNeed;
        user.lv++;
        alert(`🎊 CHÚC MỪNG! Bạn đã lên Cấp ${user.lv}`);
        updateUI();
    }
}

// 5. ĐIỀU KHIỂN MODAL MENU
function openMenu(type) {
    const overlay = document.getElementById('modal-overlay');
    const title = document.getElementById('modal-title');
    const content = document.getElementById('modal-content');
    
    overlay.classList.remove('modal-hide');
    content.innerHTML = ""; // Xóa nội dung cũ

    switch(type) {
        case 'shop':
            title.innerText = "🛒 SIÊU THỊ TỔNG HỢP";
            if (typeof renderShop === "function") renderShop(content);
            break;
        case 'bag':
            title.innerText = "🎒 KHO HÀNG CỦA BẠN";
            renderInventory(content);
            break;
        case 'leaderboard':
            title.innerText = "🏆 BẢNG XẾP HẠNG";
            renderLeaderboard(content);
            break;
        case 'social':
            title.innerText = "🧤 ĐI TRỘM TIỀN";
            content.innerHTML = `
                <div style="text-align:center; padding:20px;">
                    <p>Hàng xóm đang ngủ say...</p>
                    <div style="font-size:50px; margin:15px;">🏠</div>
                    <button class="btn-action" style="background:#d32f2f; width:100%" onclick="stealAction()">ĐỘT NHẬP</button>
                </div>`;
            break;
    }
}

// 6. CÁC HÀM PHỤ TRỢ (TRỘM, KHO, LƯU TRỮ)
function stealAction() {
    if (Math.random() > 0.5) {
        let gift = Math.floor(Math.random() * 200) + 50;
        user.money += gift;
        alert(`💰 Thành công! Bạn trộm được ${gift}$`);
    } else {
        user.money = Math.max(0, user.money - 100);
        alert(`🚓 Ôi không! Bị chủ nhà bắt được, bạn bị phạt 100$`);
    }
    updateUI();
}

function renderInventory(container) {
    let html = '<div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:10px; padding:10px;">';
    for (let item in user.inv) {
        if(user.inv[item] > 0) {
            html += `<div style="text-align:center; background:#f0f0f0; padding:10px; border-radius:10px;">
                        <div style="font-size:24px;">📦</div>
                        <b>${item}</b><br>x${user.inv[item]}
                     </div>`;
        }
    }
    container.innerHTML = html + '</div>';
}

function renderLeaderboard(container) {
    let players = [
        {name: "Admin", money: 999999},
        {name: user.name || "Bạn", money: user.money},
        {name: "Nông Dân Chăm Chỉ", money: 5000}
    ].sort((a,b) => b.money - a.money);

    let html = '<table style="width:100%; text-align:left;">';
    players.forEach((p, i) => {
        html += `<tr style="padding:10px; border-bottom:1px solid #eee;">
                    <td>${i+1}. ${p.name}</td>
                    <td>${p.money.toLocaleString()}$</td>
                 </tr>`;
    });
    container.innerHTML = html + '</table>';
}

function updateQuestUI() {
    const qDesc = document.getElementById('quest-desc');
    const qProg = document.getElementById('quest-progress');
    if (qDesc && qProg) {
        qProg.innerText = `(${user.quest.current}/${user.quest.target})`;
    }
}

function closeMenu() {
    document.getElementById('modal-overlay').classList.add('modal-hide');
}

function saveGameData() {
    localStorage.setItem('farm_pro_2026', JSON.stringify(user));
}

function claimDailyReward() {
    let today = new Date().toDateString();
    if (user.lastLogin === today) {
        alert("Mai quay lại nhé!");
    } else {
        user.money += 500;
        user.lastLogin = today;
        alert("🎁 Nhận được 500$ điểm danh!");
        updateUI();
    }
}

// 7. VÒNG LẶP GAME
setInterval(() => {
    if (typeof updateCropsLogic === "function") updateCropsLogic();
    // Các logic khác...
}, 1000);

// Khởi chạy khi tải trang
showLogin();
updateUI();
