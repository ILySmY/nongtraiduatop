/**
 * =======================================================================
 * FARM EMPIRE PRO 2026 - CORE ENGINE (PHIÊN BẢN CỰC HẠN V3.0)
 * Quản lý: Bảo mật, Đua Top, Đi trộm, Điểm danh, Lưu trữ.
 * =======================================================================
 */

// 1. KHỞI TẠO DỮ LIỆU NGƯỜI DÙNG NÂNG CAO
let user = JSON.parse(localStorage.getItem('farm_pro_2026')) || {
    name: "Nông dân Pro",
    password: "", // Bảo mật nick
    money: 1000,
    lv: 1,
    xp: 0,
    lastLogin: "", // Điểm danh hàng ngày
    activeSeed: 'corn',
    plots: Array(9).fill(null).map(() => ({ status: 'empty', type: null, timer: 0 })),
    inv: { corn: 0, tomato: 0, egg: 0, milk: 0, popcorn: 0, sauce: 0, bread: 0, meat: 0, wool: 0, cheese: 0 },
    machines: [],
    animals: [],
    quest: { id: 1, current: 0, target: 5, type: 'plant' }
};

// 2. HỆ THỐNG ĐIỂM DANH HÀNG NGÀY
function claimDailyReward() {
    let today = new Date().toDateString();
    if (user.lastLogin === today) {
        alert("📅 Bạn đã nhận quà hôm nay rồi! Hãy quay lại vào ngày mai.");
    } else {
        user.money += 1000;
        user.lastLogin = today;
        alert("🎁 CHÚC MỪNG! Bạn nhận được 1,000$ quà điểm danh hàng ngày.");
        saveGameData();
        updateUI();
    }
}

// 3. HỆ THỐNG ĐĂNG NHẬP & BẢO MẬT
function handleLogin() {
    if (!user.password) {
        let pass = prompt("Thiết lập mật khẩu cấp 2 để bảo vệ nick:");
        if (pass) {
            user.password = pass;
            alert("🔒 Đã cài đặt mật khẩu thành công!");
            saveGameData();
        }
    } else {
        let check = prompt("Nhập mật khẩu để xác minh chủ sở hữu:");
        if (check === user.password) {
            alert("✅ Xác minh thành công!");
        } else {
            alert("❌ Sai mật khẩu! Bạn đang chơi dưới quyền khách.");
        }
    }
}

// 4. HỆ THỐNG "ĐI TRỘM" (SOCIAL SYSTEM)
function stealAction() {
    // Tỉ lệ trộm thành công là 50/50
    const success = Math.random() > 0.5;
    if (success) {
        const reward = Math.floor(Math.random() * 500) + 100;
        user.money += reward;
        alert(`🕵️ Bạn đã đột nhập thành công và trộm được ${reward}$ từ nhà hàng xóm!`);
    } else {
        const penalty = 200;
        user.money = Math.max(0, user.money - penalty);
        alert(`🚓 Bị chủ nhà bắt gặp! Bạn bị phạt ${penalty}$`);
    }
    updateUI();
    saveGameData();
}

// 5. ĐIỀU KHIỂN GIAO DIỆN MODAL NÂNG CAO
function openMenu(type) {
    const overlay = document.getElementById('modal-overlay');
    const title = document.getElementById('modal-title');
    const content = document.getElementById('modal-content');
    overlay.classList.remove('modal-hide');
    
    if (type === 'shop') {
        title.innerText = "🛒 SIÊU THỊ NÔNG NGHIỆP";
        renderShop(content); // Hiển thị cả hạt giống và vật nuôi
    } else if (type === 'leaderboard') {
        title.innerText = "🏆 BẢNG XẾP HẠNG ĐẠI GIA";
        renderLeaderboard(content);
    } else if (type === 'social') {
        title.innerText = "🧤 HOẠT ĐỘNG PHI PHÁP";
        content.innerHTML = `
            <div style="text-align:center; padding:20px;">
                <p>Bạn đang đứng trước nhà của <b>3Lonely0</b></p>
                <div style="font-size:50px; margin:20px;">🏡</div>
                <button class="btn-action" style="background:#d32f2f; width:100%" onclick="stealAction()">ĐỘT NHẬP & TRỘM TIỀN</button>
            </div>
        `;
    } else if (type === 'profile') {
        title.innerText = "👤 HỒ SƠ CỦA BẠN";
        content.innerHTML = `
            <div style="padding:10px;">
                <p>Tên: <b>${user.name}</b></p>
                <p>Cấp độ: ${user.lv}</p>
                <p>Mật khẩu: ${user.password ? "****" : "Chưa cài đặt"}</p>
                <button class="btn-action" onclick="handleLogin()">ĐỔI MẬT KHẨU</button>
            </div>
        `;
    } else if (type === 'build') {
        title.innerText = "⚒️ XÂY DỰNG NHÀ MÁY";
        renderBuildMenu(content);
    } else if (type === 'bag') {
        title.innerText = "🎒 KHO HÀNG CÔNG NGHIỆP";
        renderInventory(content);
    }
}

// 6. RENDER BẢNG XẾP HẠNG (GIẢ LẬP)
function renderLeaderboard(container) {
    let players = [
        {name: "Top 1 Sever", money: 5000000},
        {name: "Đại Gia 2026", money: 2000000},
        {name: user.name + " (Bạn)", money: user.money},
        {name: "Nông Dân Chăm Chỉ", money: 10000}
    ].sort((a,b) => b.money - a.money);

    let html = `<table style="width:100%; border-collapse:collapse;">
        <tr style="background:#eee;"><th>#</th><th>Tên</th><th>Tiền</th></tr>`;
    players.forEach((p, i) => {
        html += `<tr style="border-bottom:1px solid #ddd; ${p.name.includes('(Bạn)') ? 'background:#fff9c4' : ''}">
            <td style="padding:10px;">${i+1}</td>
            <td>${p.name}</td>
            <td>${p.money.toLocaleString()}$</td>
        </tr>`;
    });
    container.innerHTML = html + "</table>";
}

// 7. CÁC HÀM CƠ BẢN (GIỮ NGUYÊN & NÂNG CẤP)
function gameLoop() {
    if (typeof updateCropsLogic === "function") updateCropsLogic();
    if (typeof updateMachinesLogic === "function") updateMachinesLogic();
    if (typeof updateAnimalsLogic === "function") updateAnimalsLogic();
    updateUI();
}

function updateUI() {
    document.getElementById('user-money').innerText = user.money.toLocaleString();
    document.getElementById('user-lv').innerText = user.lv;
    const xpNeed = user.lv * 1000;
    document.getElementById('lv-fill').style.width = (user.xp / xpNeed * 100) + "%";
    updateQuestUI();
    if(Date.now() % 10000 < 1000) saveGameData(); // Lưu mỗi 10 giây
}

function updateQuestUI() {
    const qDesc = document.getElementById('quest-desc');
    const qProg = document.getElementById('quest-progress');
    if (user.quest.id === 1) {
        qDesc.innerText = "Trồng và thu hoạch Ngô";
        qProg.innerText = `(${user.quest.current}/${user.quest.target})`;
    } else {
        qDesc.innerText = "Phát triển nông trại của bạn!";
        qProg.innerText = "Done";
    }
}

function closeMenu() {
    document.getElementById('modal-overlay').classList.add('modal-hide');
}

function saveGameData() {
    localStorage.setItem('farm_pro_2026', JSON.stringify(user));
}

function checkLevelUp() {
    const xpNeed = user.lv * 1000;
    if (user.xp >= xpNeed) {
        user.lv++;
        user.xp = 0;
        alert("🎉 CẤP ĐỘ MỚI: " + user.lv);
    }
}

function switchTab(tab) {
    // Logic chuyển tab nếu cần (hiện tại tất cả hiển thị ở main)
    console.log("Switched to " + tab);
}

setInterval(gameLoop, 1000);
updateUI();
