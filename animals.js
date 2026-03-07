/**
 * ANIMALS SYSTEM - HỆ THỐNG CHĂN NUÔI CÔNG NGHIỆP V3.0
 */
const ANIMAL_DATA = {
    chicken: { name: "Gà Đẻ Trứng", icon: "🐔", cost: 800, product: "egg", p_icon: "🥚", time: 30, reward: 150, xp: 50 },
    cow: { name: "Bò Lấy Sữa", icon: "🐄", cost: 3000, product: "milk", p_icon: "🥛", time: 60, reward: 500, xp: 150 },
    pig: { name: "Heo Lấy Thịt", icon: "🐷", cost: 10000, product: "meat", p_icon: "🥓", time: 120, reward: 2000, xp: 500 },
    sheep: { name: "Cừu Lấy Lông", icon: "🐑", cost: 25000, product: "wool", p_icon: "🧶", time: 180, reward: 5000, xp: 1200 },
    duck: { name: "Vịt Siêu Trứng", icon: "🦆", cost: 5000, product: "egg", p_icon: "🥚", time: 20, reward: 300, xp: 100 }
};

function renderAnimals() {
    const list = document.getElementById('animal-list');
    if(!list) return;

    if(user.animals.length === 0) {
        list.innerHTML = `<p style="font-size:12px; color:#666; padding:10px;">Chưa có vật nuôi. Hãy mua tại Cửa Hàng!</p>`;
        return;
    }

    list.innerHTML = '';
    user.animals.forEach((ani, index) => {
        const data = ANIMAL_DATA[ani.id];
        const card = document.createElement('div');
        card.className = "unit-card animal-unit";
        
        const isReady = ani.timer <= 0;
        const prg = ((data.time - ani.timer) / data.time) * 100;

        card.innerHTML = `
            <div style="font-size:40px; margin-bottom:5px;">${isReady ? data.p_icon : data.icon}</div>
            <b style="font-size:12px;">${data.name}</b>
            <div class="lv-progress" style="width:85%; margin:8px auto; background:#eee; height:6px; border-radius:3px; overflow:hidden;">
                <div style="width:${isReady ? 100 : prg}%; height:100%; background: #ff9800; transition: width 1s linear;"></div>
            </div>
            <button class="btn-action" 
                style="padding:6px 12px; font-size:11px; background:${isReady ? '#f57c00' : '#8d6e63'}; border:none; color:white; border-radius:12px; cursor:pointer;"
                onclick="collectAnimal(${index})">
                ${isReady ? 'THU HOẠCH' : 'ĐANG LỚN'}
            </button>
        `;
        list.appendChild(card);
    });
}

function collectAnimal(index) {
    let ani = user.animals[index];
    const data = ANIMAL_DATA[ani.id];

    if(ani.timer <= 0) {
        // Cộng sản phẩm vào kho
        user.inv[data.product] = (user.inv[data.product] || 0) + 1;
        user.money += data.reward;
        user.xp += data.xp;
        
        ani.timer = data.time; // Reset thời gian nuôi để tiếp tục chu kỳ sau
        
        alert(`✨ Thu hoạch thành công ${data.p_icon}!\n💰 Nhận: ${data.reward}$\n⭐ XP: ${data.xp}`);
        
        if(typeof checkLevelUp === "function") checkLevelUp();
        updateUI();
    } else {
        alert(`⏳ ${data.name} đang lớn, còn ${ani.timer} giây nữa mới có sản phẩm!`);
    }
}

function updateAnimalsLogic() {
    user.animals.forEach(ani => {
        if(ani.timer > 0) ani.timer--;
    });
    renderAnimals();
}

function buyAnimal(id) {
    const data = ANIMAL_DATA[id];
    if(user.money >= data.cost) {
        user.money -= data.cost;
        user.animals.push({ id: id, timer: data.time });
        
        if(typeof closeMenu === "function") closeMenu();
        alert(`🐣 Chúc mừng! Bạn đã mua một bé ${data.name}!`);
        
        updateUI();
        renderAnimals();
    } else {
        alert("💸 Bạn không đủ tiền để mua vật nuôi này!");
    }
}

/**
 * HÀM HIỂN THỊ KHO HÀNG (Dùng chung cho core.js)
 */
function renderInventory(container) {
    let html = '<div style="display:grid; grid-template-columns: repeat(2, 1fr); gap:10px; padding:10px;">';
    let hasItem = false;

    for(let item in user.inv) {
        if(user.inv[item] > 0) {
            hasItem = true;
            html += `
            <div class="bag-card" style="background:#fff; border:2px solid #e0e0e0; border-radius:15px; padding:15px; text-align:center; box-shadow: 0 2px 5px rgba(0,0,0,0.05);">
                <div style="font-size:35px; margin-bottom:5px;">${getItemIcon(item)}</div>
                <b style="font-size:12px; color:#333;">${item.toUpperCase()}</b><br>
                <span style="font-size:16px; color:#2e7d32; font-weight:bold;">Số lượng: ${user.inv[item]}</span>
            </div>`;
        }
    }
    html += '</div>';
    
    if(!hasItem) {
        container.innerHTML = `<div style="text-align:center; padding:40px; color:#999;">📭 Kho hàng hiện đang trống rỗng...</div>`;
    } else {
        container.innerHTML = html;
    }
}

/**
 * HÀM LẤY ICON SẢN PHẨM
 */
function getItemIcon(id) {
    const icons = { 
        corn:'🌽', tomato:'🍅', 
        egg:'🥚', milk:'🥛', meat:'🥓', wool:'🧶',
        popcorn:'🍿', sauce:'🥫', bread:'🍞', cheese:'🧀', mayo:'🍶' 
    };
    return icons[id] || '📦';
}
