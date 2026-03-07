/**
 * CROPS SYSTEM - HỆ THỐNG CÂY TRỒNG ĐA DẠNG V3.0
 */
const CROP_DATA = {
    corn: { name: "Ngô (Bắp)", icon: "🌽", cost: 20, time: 10, xp: 10, lv: 1, reward: 40 },
    tomato: { name: "Cà chua", icon: "🍅", cost: 50, time: 30, xp: 25, lv: 2, reward: 120 },
    carrot: { name: "Cà rốt", icon: "🥕", cost: 100, time: 60, xp: 50, lv: 3, reward: 250 },
    wheat: { name: "Lúa mì", icon: "🌾", cost: 200, time: 120, xp: 100, lv: 5, reward: 500 },
    strawberry: { name: "Dâu tây", icon: "🍓", cost: 500, time: 300, xp: 250, lv: 8, reward: 1500 },
    watermelon: { name: "Dưa hấu", icon: "🍉", cost: 1000, time: 600, xp: 600, lv: 10, reward: 4000 },
    pumpkin: { name: "Bí ngô", icon: "🎃", cost: 2500, time: 1200, xp: 1500, lv: 15, reward: 12000 }
};

// 1. HIỂN THỊ CÁNH ĐỒNG
function renderCrops() {
    const grid = document.getElementById('farm-grid');
    if(!grid) return;
    grid.innerHTML = '';

    user.plots.forEach((plot, index) => {
        const div = document.createElement('div');
        div.className = `plot-unit ${plot.status === 'ready' ? 'ready' : ''}`;
        
        let content = "";
        if(plot.status === 'empty') {
            content = `<span style="font-size:20px; color:rgba(255,255,255,0.3)">+</span>`;
        } else {
            const data = CROP_DATA[plot.type];
            if(plot.status === 'growing') {
                const prg = ((data.time - plot.timer) / data.time) * 100;
                content = `
                    <div style="font-size:20px; filter: grayscale(100%) opacity(0.5)">${data.icon}</div>
                    <div style="width:70%; height:4px; background:#333; margin-top:5px; border-radius:2px; overflow:hidden;">
                        <div style="width:${prg}%; height:100%; background:#4caf50;"></div>
                    </div>`;
            } else if(plot.status === 'ready') {
                content = `<div style="font-size:35px; cursor:pointer;">${data.icon}</div>`;
            }
        }

        div.innerHTML = content;
        div.onclick = () => handlePlotClick(index);
        grid.appendChild(div);
    });
}

// 2. XỬ LÝ BẤM VÀO Ô ĐẤT
function handlePlotClick(index) {
    let plot = user.plots[index];
    if(plot.status === 'empty') {
        const data = CROP_DATA[user.activeSeed];
        if(user.lv < data.lv) {
            alert(`🔒 Cần Cấp ${data.lv} để trồng ${data.name}!`);
            return;
        }
        if(user.money >= data.cost) {
            user.money -= data.cost;
            plot.status = 'growing';
            plot.type = user.activeSeed;
            plot.timer = data.time;
            updateUI();
        } else {
            alert("Hết tiền mua hạt giống rồi!");
        }
    } else if(plot.status === 'ready') {
        const data = CROP_DATA[plot.type];
        user.money += data.reward;
        user.xp += data.xp;
        user.inv[plot.type] = (user.inv[plot.type] || 0) + 1;
        
        plot.status = 'empty';
        plot.type = null;
        
        if(user.quest.id === 1 && plot.type === 'corn') {
            user.quest.current++;
            if(user.quest.current >= user.quest.target) {
                user.quest.id = 2;
                user.money += 500;
                alert("Hoàn thành nhiệm vụ! Thưởng 500$");
            }
        }
        
        checkLevelUp();
        updateUI();
    }
}

// 3. LOGIC THỜI GIAN
function updateCropsLogic() {
    user.plots.forEach(plot => {
        if(plot.status === 'growing') {
            plot.timer--;
            if(plot.timer <= 0) plot.status = 'ready';
        }
    });
    renderCrops();
}

// 4. RENDER CỬA HÀNG (Hạt giống & Vật nuôi kết hợp)
function renderShop(container) {
    let html = '<div style="padding:5px;">';
    
    // Phần hạt giống
    html += '<h4 style="margin:10px 0; color:var(--p-green)">🌱 HẠT GIỐNG</h4>';
    for(let id in CROP_DATA) {
        const c = CROP_DATA[id];
        const locked = user.lv < c.lv;
        html += `
        <div class="shop-item" style="opacity: ${locked ? 0.6 : 1}">
            <span style="font-size:30px">${locked ? '🔒' : c.icon}</span>
            <div style="flex:1">
                <b>${c.name}</b><br>
                <small>Giá: ${c.cost}$ | Cấp: ${c.lv}</small>
            </div>
            <button class="btn-action" onclick="selectSeed('${id}')" ${locked ? 'disabled' : ''}>
                ${user.activeSeed === id ? 'ĐANG CHỌN' : 'CHỌN'}
            </button>
        </div>`;
    }

    // Phần vật nuôi (Đã đưa sang Shop theo ý bạn)
    html += '<h4 style="margin:20px 0 10px 0; color:var(--p-green)">🐣 VẬT NUÔI</h4>';
    if (typeof ANIMAL_DATA !== 'undefined') {
        for(let id in ANIMAL_DATA) {
            const a = ANIMAL_DATA[id];
            html += `
            <div class="shop-item">
                <span style="font-size:30px">${a.icon}</span>
                <div style="flex:1">
                    <b>${a.name}</b><br>
                    <small>Giá: ${a.cost}$ | SP: ${a.p_icon}</small>
                </div>
                <button class="btn-action" onclick="buyAnimal('${id}')">MUA</button>
            </div>`;
        }
    }
    
    html += '</div>';
    container.innerHTML = html;
}

function selectSeed(id) {
    user.activeSeed = id;
    alert(`Đã chọn hạt giống: ${CROP_DATA[id].name}`);
    closeMenu();
    updateUI();
}
