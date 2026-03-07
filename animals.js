/**
 * ANIMALS SYSTEM - HỆ THỐNG CHĂN NUÔI
 */
const ANIMAL_DATA = {
    chicken: { name: "Gà Đẻ Trứng", icon: "🐔", cost: 800, product: "egg", p_icon: "🥚", time: 30, reward: 100, xp: 40 },
    cow: { name: "Bò Lấy Sữa", icon: "🐄", cost: 2500, product: "milk", p_icon: "🥛", time: 60, reward: 350, xp: 120 }
};

function renderAnimals() {
    const list = document.getElementById('animal-list');
    if(!list) return;

    if(user.animals.length === 0) {
        list.innerHTML = `<p style="font-size:12px; color:#666; padding:10px;">Chưa có vật nuôi.</p>`;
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
            <div style="font-size:35px">${isReady ? data.p_icon : data.icon}</div>
            <b style="font-size:11px">${data.name}</b>
            <div class="lv-progress" style="width:80%; margin:5px auto;">
                <div id="lv-fill" style="width:${isReady ? 100 : prg}%; background: #ff9800;"></div>
            </div>
            <button class="btn-action" style="padding:4px 8px; font-size:10px; background:#795548" 
                onclick="collectAnimal(${index})">
                ${isReady ? 'THU HOẠCH' : 'ĐANG LỚN...'}
            </button>
        `;
        list.appendChild(card);
    });
}

function collectAnimal(index) {
    let ani = user.animals[index];
    const data = ANIMAL_DATA[ani.id];

    if(ani.timer <= 0) {
        user.inv[data.product] = (user.inv[data.product] || 0) + 1;
        user.money += data.reward;
        user.xp += data.xp;
        ani.timer = data.time; // Reset thời gian nuôi
        alert(`Nhận được 1 ${data.p_icon}! +${data.reward}$`);
        checkLevelUp();
    } else {
        alert(`Vật nuôi chưa tạo ra sản phẩm, vui lòng đợi!`);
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
        closeMenu();
        alert(`🐥 Đã mua ${data.name}!`);
        updateUI();
    } else {
        alert("Không đủ tiền mua vật nuôi!");
    }
}

// Bổ sung hàm render kho hàng cho tệp core.js gọi đến
function renderInventory(container) {
    let html = '<div class="bag-grid">';
    for(let item in user.inv) {
        if(user.inv[item] > 0) {
            html += `
            <div class="bag-card" style="background:#f1f8e9; border:1px solid #c8e6c9; border-radius:10px; padding:10px; text-align:center;">
                <div style="font-size:30px">${getItemIcon(item)}</div>
                <small>${item.toUpperCase()}</small><br>
                <b>SL: ${user.inv[item]}</b>
            </div>`;
        }
    }
    html += '</div>';
    container.innerHTML = user.inv && Object.values(user.inv).some(v => v > 0) ? html : "<p>Kho trống rỗng...</p>";
}

function getItemIcon(id) {
    const icons = { corn:'🌽', tomato:'🍅', egg:'🥚', milk:'🥛', popcorn:'🍿', sauce:'🥫' };
    return icons[id] || '📦';
}
