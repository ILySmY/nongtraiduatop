/**
 * MACHINES SYSTEM - HỆ THỐNG NHÀ MÁY CÔNG NGHIỆP
 */
const MACHINE_DATA = {
    popcorn_machine: { 
        name: "Máy Nổ Bắp", icon: "🍿", cost: 2000, 
        input: "corn", time: 20, reward_money: 500, xp: 200, output_id: "popcorn" 
    },
    sauce_factory: { 
        name: "Máy Ép Sốt", icon: "🥫", cost: 5000, 
        input: "tomato", time: 40, reward_money: 1200, xp: 500, output_id: "sauce" 
    }
};

function renderMachines() {
    const list = document.getElementById('machine-list');
    if(!list) return;
    
    if(user.machines.length === 0) {
        list.innerHTML = `<p style="font-size:12px; color:#666; padding:10px;">Chưa có máy móc. Hãy vào mục "Xây dựng" để mua!</p>`;
        return;
    }

    list.innerHTML = '';
    user.machines.forEach((m, index) => {
        const data = MACHINE_DATA[m.id];
        const card = document.createElement('div');
        card.className = `unit-card machine-unit ${m.status}`;
        
        let statusText = "Đang nghỉ";
        let progressHtml = "";

        if(m.status === 'working') {
            statusText = "Đang chế biến...";
            const prg = ((data.time - m.timer) / data.time) * 100;
            progressHtml = `<div class="lv-progress" style="width:80%; margin:5px auto;"><div id="lv-fill" style="width:${prg}%"></div></div>`;
        } else if(m.status === 'done') {
            statusText = "HOÀN THÀNH!";
            card.style.borderColor = "var(--gold)";
            card.style.background = "#fff9c4";
        }

        card.innerHTML = `
            <div style="font-size:30px">${data.icon}</div>
            <b style="font-size:11px">${data.name}</b>
            ${progressHtml}
            <small style="font-size:10px">${statusText}</small>
            <button class="btn-action" style="padding:4px 8px; font-size:10px; margin-top:5px" 
                onclick="handleMachineAction(${index})">
                ${m.status === 'done' ? 'THU HOẠCH' : 'CHẠY MÁY'}
            </button>
        `;
        list.appendChild(card);
    });
}

function handleMachineAction(index) {
    let m = user.machines[index];
    const data = MACHINE_DATA[m.id];

    if(m.status === 'idle') {
        // Kiểm tra nguyên liệu trong kho
        if(user.inv[data.input] > 0) {
            user.inv[data.input]--;
            m.status = 'working';
            m.timer = data.time;
            alert(`Đã đưa 1 ${data.input} vào máy!`);
        } else {
            alert(`Bạn không có đủ ${data.input} (Cần thu hoạch từ cánh đồng)`);
        }
    } else if(m.status === 'done') {
        // Thu hoạch thành phẩm
        user.inv[data.output_id] = (user.inv[data.output_id] || 0) + 1;
        user.money += data.reward_money;
        user.xp += data.xp;
        m.status = 'idle';
        alert(`Thu hoạch thành công ${data.icon}! Nhận ${data.reward_money}$`);
        checkLevelUp();
    }
}

function updateMachinesLogic() {
    user.machines.forEach(m => {
        if(m.status === 'working' && m.timer > 0) {
            m.timer--;
            if(m.timer <= 0) m.status = 'done';
        }
    });
    renderMachines();
}

// Hàm render menu Xây dựng (gọi từ core.js)
function renderBuildMenu(container) {
    let html = '<h4>🏗️ NHÀ MÁY CÔNG NGHIỆP</h4>';
    for(let id in MACHINE_DATA) {
        const m = MACHINE_DATA[id];
        html += `
        <div class="shop-item">
            <span style="font-size:35px">${m.icon}</span>
            <div style="flex:1">
                <b>${m.name}</b><br>
                <small>Giá xây: ${m.cost}$ | Sản phẩm: ${m.output_id}</small>
            </div>
            <button class="btn-action" onclick="buyMachine('${id}')">XÂY DỰNG</button>
        </div>`;
    }
    
    html += '<h4 style="margin-top:20px">🐣 VẬT NUÔI</h4>';
    for(let id in ANIMAL_DATA) {
        const a = ANIMAL_DATA[id];
        html += `
        <div class="shop-item">
            <span style="font-size:35px">${a.icon}</span>
            <div style="flex:1"><b>${a.name}</b><br><small>Giá: ${a.cost}$</small></div>
            <button class="btn-action" onclick="buyAnimal('${id}')">MUA</button>
        </div>`;
    }
    container.innerHTML = html;
}

function buyMachine(id) {
    const data = MACHINE_DATA[id];
    if(user.money >= data.cost) {
        user.money -= data.cost;
        user.machines.push({ id: id, status: 'idle', timer: 0 });
        closeMenu();
        alert(`🏗️ Đã xây xong ${data.name}!`);
        updateUI();
    } else {
        alert("Không đủ tiền xây nhà máy!");
    }
}
