/**
 * =======================================================================
 * FARM EMPIRE PRO 2026 - CORE ENGINE (PHIÊN BẢN CỰC HẠN V5.5)
 * Quản lý: Bảo mật, Đua Top, Đi trộm, Điểm danh, Lưu trữ, Xây dựng.
 * =======================================================================
 */

// 1. KHỞI TẠO DỮ LIỆU NGƯỜI DÙNG NÂNG CAO
let user = JSON.parse(localStorage.getItem('farm_pro_2026')) || {
    name: "Nông dân Pro",
    password: "", 
    money: 1000,
    lv: 1,
    xp: 0,
    lastLogin: "", 
    activeSeed: 'corn',
    plots: Array(9).fill(null).map(() => ({ status: 'empty', type: null, timer: 0 })),
    inv: { 
        corn: 0, tomato: 0, egg: 0, milk: 0, 
        popcorn: 0, sauce: 0, bread: 0, meat: 0, 
        wool: 0, cheese: 0 
    },
    machines: [], // Danh sách máy đã mua
    animals: [],  // Danh sách thú đã mua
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
    
    if (!overlay) return;
    overlay.classList.remove('modal-hide');
    
    if (type === 'shop') {
        title.innerText = "🛒 SIÊU THỊ NÔNG NGHIỆP";
        if (typeof renderShop === "function") renderShop(content);
    } 
    else if (type === 'leaderboard') {
        title.innerText = "🏆 BẢNG XẾP HẠNG ĐẠI GIA";
        renderLeaderboard(content);
    } 
    else if (type === 'social') {
        title.innerText = "🧤 HOẠT ĐỘNG PHI PHÁP";
        content.innerHTML = `
            <div style="text-align:center; padding:20px;">
                <p>Bạn đang đứng trước nhà của <b>3Lonely0</b></p>
                <div style="font-size:50px; margin:20px;">🏡</div>
                <button class="btn-action" style="background:#d32f2f; width:100%" onclick="stealAction()">ĐỘT NHẬP & TRỘM TIỀN</button>
            </div>
        `;
    } 
    else if (type === 'profile') {
        title.innerText = "👤 HỒ SƠ CỦA BẠN";
        content.innerHTML = `
            <div style="padding:10px;">
                <p>Tên: <b>${user.name}</b></p>
                <p>Cấp độ: ${user.lv}</p>
                <p>Mật khẩu: ${user.password ? "****" : "Chưa cài đặt"}</p>
                <button class="btn-action" onclick="handleLogin()">ĐỔI MẬT KHẨU</button>
            </div>
        `;
    } 
    else if (type === 'build') {
        title.innerText = "⚒️ XÂY DỰNG NHÀ MÁY";
        renderBuildMenu(content);
    } 
    else if (type === 'bag') {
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

// 7. HỆ THỐNG XÂY DỰNG (SỬA LỖI MUA MÁY/THÚ)
function renderBuildMenu(container) {
    let items = [
        { id: 'popcorn_m', name: 'Máy Nổ Bắp', price: 2000, icon: '🍿', type: 'machine' },
        { id: 'sauce_m', name: 'Máy Ép Sốt', price: 5000, icon: '🥫', type: 'machine' },
        { id: 'chicken_h', name: 'Chuồng Gà', price: 800, icon: '🐔', type: 'animal' },
        { id: 'cow_h', name: 'Chuồng Bò', price: 1500, icon: '🐄', type: 'animal' }
    ];

    let html = `<div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; padding:10px;">`;
    
    items.forEach(item => {
        html += `
            <div style="background:#fff; padding:15px; border-radius:12px; text-align:center; border:2px solid #f0f0f0;">
                <div style="font-size:35px; margin-bottom:5px;">${item.icon}</div>
                <b style="font-size:14px;">${item.name}</b><br>
                <span style="color:#27ae60; font-weight:bold;">${item.price.toLocaleString()}$</span><br><br>
                <button class="btn-action" style="width:100%" onclick="buyBuild('${item.id}', ${item.price}, '${item.type}')">XÂY NGAY</button>
            </div>`;
    });
    
    container.innerHTML = html + `</div>`;
}

function buyBuild(id, price, type) {
    if (user.money >= price) {
        user.money -= price;
        
        // Đưa dữ liệu vào đúng mảng để hiển thị ngoài giao diện
        if (type === 'machine') {
            user.machines.push({ id: id, status: 'idle', progress: 0 });
        } else {
            user.animals.push({ id: id, lastProduce: Date.now() });
        }
        
        alert("✔️ Xây dựng thành công! Hãy kiểm tra khu vực tương ứng.");
        
        saveGameData();
        updateUI();
        closeMenu();
        
        // Gọi render lại nếu đang đứng ở tab đó
        if (typeof renderMachines === "function") renderMachines();
        if (typeof renderAnimals === "function") renderAnimals();
    } else {
        alert("❌ Bạn không đủ tiền!");
    }
}

// 8. CÁC HÀM CƠ BẢN (GAME LOOP)
function gameLoop() {
    if (typeof updateCropsLogic === "function") updateCropsLogic();
    if (typeof updateMachinesLogic === "function") updateMachinesLogic();
    if (typeof updateAnimalsLogic === "function") updateAnimalsLogic();
    
    updateUI();
}

function updateUI() {
    const moneyEl = document.getElementById('user-money');
    const lvEl = document.getElementById('user-lv');
    
    if (moneyEl) moneyEl.innerText = user.money.toLocaleString();
    if (lvEl) lvEl.innerText = user.lv;
    
    const xpNeed = user.lv * 1000;
    const fillEl = document.getElementById('lv-fill');
    
    if (fillEl) {
        fillEl.style.width = (user.xp / xpNeed * 100) + "%";
    }
    
    updateQuestUI();
    
    // Tự động lưu dữ liệu
    saveGameData(); 
}

function updateQuestUI() {
    const qDesc = document.getElementById('quest-desc');
    const qProg = document.getElementById('quest-progress');
    
    if (!qDesc || !qProg) return;

    if (user.quest.id === 1) {
        qDesc.innerText = "Trồng và thu hoạch Ngô";
        qProg.innerText = `(${user.quest.current}/${user.quest.target})`;
    } else {
        qDesc.innerText = "Phát triển nông trại!";
        qProg.innerText = "Xong";
    }
}

// 9. KHO HÀNG (INVENTORY)
function renderInventory(container) {
    let html = '<div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; padding:10px;">';
    
    for (let item in user.inv) {
        if (user.inv[item] > 0) {
            html += `
                <div style="text-align:center; background:#f9f9f9; padding:10px; border-radius:10px; border:1px solid #eee;">
                    <div style="font-size:25px;">📦</div>
                    <b style="font-size:12px;">${item}</b><br>
                    <small>Số lượng: ${user.inv[item]}</small>
                </div>`;
        }
    }
    
    container.innerHTML = html + '</div>';
}

// 10. CHUYỂN VÙNG (SWITCH ZONE)
function switchZone(zoneId, btnElement) {
    const contents = document.querySelectorAll('.zone-content');
    const buttons = document.querySelectorAll('.sub-item');
    
    contents.forEach(z => z.classList.remove('active'));
    buttons.forEach(b => b.classList.remove('active'));
    
    const targetZone = document.getElementById(`zone-${zoneId}`);
    if (targetZone) {
        targetZone.classList.add('active');
        btnElement.classList.add('active');
    }

    // Tải lại dữ liệu máy/thú khi chuyển tab
    if (zoneId === 'industrial' && typeof renderMachines === "function") renderMachines();
    if (zoneId === 'animals' && typeof renderAnimals === "function") renderAnimals();
}

// 11. LƯU TRỮ VÀ ĐÓNG MENU
function saveGameData() {
    localStorage.setItem('farm_pro_2026', JSON.stringify(user));
}

function closeMenu() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.classList.add('modal-hide');
}

// KHỞI CHẠY
setInterval(gameLoop, 1000);
updateUI();
