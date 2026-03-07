/**
 * CROPS DATABASE & LOGIC
 */
const CROP_DATA = {
    corn: { name: "Ngô (Bắp)", icon: "🌽", cost: 20, time: 10, xp: 50, reward: 0, lv: 1 },
    tomato: { name: "Cà chua", icon: "🍅", cost: 100, time: 30, xp: 150, reward: 0, lv: 2 }
};

function renderPlots() {
    const grid = document.getElementById('farm-grid');
    if(!grid) return;
    grid.innerHTML = '';

    user.plots.forEach((plot, index) => {
        const div = document.createElement('div');
        div.className = 'plot-unit';
        if(plot.status === 'ready') div.classList.add('ready');
        
        div.onclick = () => handlePlotClick(index);

        if(plot.status === 'empty') {
            div.innerHTML = '<span style="opacity:0.3">➕</span>';
        } else if(plot.status === 'growing') {
            const progress = ((CROP_DATA[plot.type].time - plot.timer) / CROP_DATA[plot.type].time) * 100;
            div.innerHTML = `🌱 <div class="lv-progress" style="width:80%"><div id="lv-fill" style="width:${progress}%"></div></div>`;
        } else if(plot.status === 'ready') {
            div.innerHTML = `<span style="font-size:40px">${CROP_DATA[plot.type].icon}</span>`;
        }
        
        grid.appendChild(div);
    });
}

function handlePlotClick(index) {
    let p = user.plots[index];
    if(p.status === 'empty') {
        const seed = CROP_DATA[user.activeSeed];
        if(user.lv < seed.lv) return alert("Cấp độ không đủ!");
        if(user.money < seed.cost) return alert("Không đủ tiền mua hạt giống!");
        
        user.money -= seed.cost;
        p.status = 'growing';
        p.type = user.activeSeed;
        p.timer = seed.time;
    } else if(p.status === 'ready') {
        // Thu hoạch vào kho
        user.inv[p.type]++;
        user.xp += CROP_DATA[p.type].xp;
        
        // Cập nhật nhiệm vụ
        if(user.quest.id === 1 && p.type === 'corn') {
            user.quest.current++;
            if(user.quest.current >= user.quest.target) {
                user.quest.id = 2;
                user.money += 1000;
                alert("Nhiệm vụ hoàn tất! Nhận 1000$");
            }
        }
        
        p.status = 'empty';
        checkLevelUp();
    }
    renderPlots();
}

function updateCropsLogic() {
    user.plots.forEach(p => {
        if(p.status === 'growing' && p.timer > 0) {
            p.timer--;
            if(p.timer <= 0) p.status = 'ready';
        }
    });
    renderPlots();
}

// Render shop hạt giống
function renderShop(container) {
    let html = '';
    for(let id in CROP_DATA) {
        const item = CROP_DATA[id];
        html += `
        <div class="shop-item">
            <span style="font-size:40px">${item.icon}</span>
            <div style="flex:1">
                <b>${item.name}</b><br>
                <small>Giá: ${item.cost}$ | Cấp: ${item.lv}</small>
            </div>
            <button class="btn-action" onclick="user.activeSeed='${id}';closeMenu();">CHỌN</button>
        </div>`;
    }
    container.innerHTML = html;
}
