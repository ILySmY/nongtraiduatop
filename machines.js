/**
 * MACHINES SYSTEM - HỆ THỐNG ĐẠI CÔNG XƯỞNG CÔNG NGHIỆP V3.0
 */
const MACHINE_DATA = {
    // Nhóm máy cơ bản
    popcorn_machine: { 
        name: "Máy Nổ Bắp", icon: "🍿", cost: 2000, 
        input: "corn", time: 20, reward_money: 500, xp: 200, output_id: "popcorn" 
    },
    sauce_factory: { 
        name: "Máy Ép Sốt", icon: "🥫", cost: 5000, 
        input: "tomato", time: 40, reward_money: 1200, xp: 500, output_id: "sauce" 
    },
    // Nhóm máy cao cấp (Mới thêm)
    bakery_pro: { 
        name: "Lò Bánh Mì VIP", icon: "🍞", cost: 15000, 
        input: "egg", time: 60, reward_money: 3500, xp: 1200, output_id: "bread" 
    },
    cheese_factory: { 
        name: "Xưởng Phô Mai", icon: "🧀", cost: 30000, 
        input: "milk", time: 120, reward_money: 8000, xp: 2500, output_id: "cheese" 
    },
    mayo_machine: {
        name: "Máy Làm Mayo", icon: "🍶", cost: 50000,
        input: "egg", time: 180, reward_money: 15000, xp: 5000, output_id: "mayo"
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
        // Thêm class dựa trên trạng thái để làm hiệu ứng CSS
        card.className = `unit-card machine-unit ${m.status}`;
        
        let statusText = "Đang nghỉ";
        let progressHtml = "";

        if(m.status === 'working') {
            statusText = "Đang chế biến...";
            const prg = ((data.time - m.timer) / data.time) * 100;
            progressHtml = `
                <div class="lv-progress" style="width:80%; margin:5px auto; height:8px; background:#ddd; border-radius:4px; overflow:hidden;">
                    <div style="width:${prg}%; height:100%; background:linear-gradient(90deg, #4caf50, #8bc34a); transition: width 1s linear;"></div>
                </div>`;
        } else if(m.status === 'done') {
            statusText = "XONG! THU HOẠCH";
            card.classList.add('ready-collect'); // Thêm hiệu ứng rung rinh trong CSS nếu có
            card.style.background = "#e3f2fd";
            card.style.border = "2px solid #2196f3";
        }

        card.innerHTML = `
            <div style="font-size:35px; margin-bottom:5px;">${data.icon}</div>
            <b style="font-size:12px; color:#333;">${data.name}</b>
            ${progressHtml}
            <div style="font-size:10px; color:#666; margin:5px 0;">${statusText}</div>
            <button class="btn-action" 
                style="background:${m.status === 'done' ? '#2196f3' : '#4caf50'}; padding:6px 12px; border-radius:15px; border:none; color:white; font-weight:bold; cursor:pointer;"
                onclick="handleMachineAction(${index})">
                ${m.status === 'done' ? 'NHẬN SP' : 'CHẠY MÁY'}
            </button>
        `;
        list.appendChild(card);
    });
}

function handleMachineAction(index) {
    let m = user.machines[index];
    const data = MACHINE_DATA[m.id];

    if(m.status === 'idle' || !m.status) {
        // Kiểm tra nguyên liệu trong kho (user.inv)
        if(user.inv[data.input] > 0) {
            user.inv[data.input]--;
            m.status = 'working';
            m.timer = data.time;
            alert(`🏭 Máy ${data.name} đã bắt đầu hoạt động!`);
        } else {
            alert(`⚠️ Thiếu nguyên liệu! Bạn cần 1 ${data.input} (Thu hoạch từ vườn hoặc chuồng).`);
        }
    } else if(m.status === 'done') {
        // Thu hoạch thành phẩm
        user.inv[data.output_id] = (user.inv[data.output_id] || 0) + 1;
        user.money += data.reward_money;
        user.xp += data.xp;
        m.status = 'idle';
        m.timer = 0;
        
        alert(`🎉 Thu hoạch ${data.icon} thành công!\n💰 Nhận: ${data.reward_money}$\n⭐ XP: ${data.xp}`);
        
        // Kiểm tra lên cấp (gọi hàm từ core.js)
        if(typeof checkLevelUp === "function") checkLevelUp();
    } else {
        alert("⏳ Máy đang bận chế biến, hãy kiên nhẫn!");
    }
    renderMachines();
    if(typeof updateUI === "function") updateUI();
}

function updateMachinesLogic() {
    user.machines.forEach(m => {
        if(m.status === 'working' && m.timer > 0) {
            m.timer--;
            if(m.timer <= 0) {
                m.status = 'done';
            }
        }
    });
    renderMachines();
}

// Hàm hiển thị danh sách xây dựng
function renderBuildMenu(container) {
    let html = '<div style="padding:10px;">';
    html += '<h3 style="color:#2e7d32; border-bottom:2px solid #2e7d32;">🏭 DANH SÁCH NHÀ MÁY</h3>';
    
    for(let id in MACHINE_DATA) {
        const m = MACHINE_DATA[id];
        // Kiểm tra xem người chơi đã có máy này chưa (tùy chọn giới hạn số lượng)
        const count = user.machines.filter(item => item.id === id).length;
        
        html += `
        <div class="shop-item" style="display:flex; align-items:center; background:#f9f9f9; margin-bottom:10px; padding:10px; border-radius:12px; border:1px solid #ddd;">
            <div style="font-size:40px; margin-right:15px;">${m.icon}</div>
            <div style="flex:1;">
                <b style="font-size:14px;">${m.name}</b><br>
                <small style="color:#666;">Cần: 1 ${m.input} ➔ Thu về: ${m.reward_money}$</small><br>
                <small style="color:#2e7d32; font-weight:bold;">Giá xây: ${m.cost.toLocaleString()}$</small>
            </div>
            <button class="btn-action" 
                style="background:#2e7d32; color:white; border:none; padding:8px 15px; border-radius:8px; cursor:pointer;"
                onclick="buyMachine('${id}')">XÂY DỰNG</button>
        </div>`;
    }
    html += '</div>';
    container.innerHTML = html;
}

function buyMachine(id) {
    const data = MACHINE_DATA[id];
    if(user.money >= data.cost) {
        user.money -= data.cost;
        // Thêm máy mới vào danh sách của user
        user.machines.push({ 
            id: id, 
            status: 'idle', 
            timer: 0 
        });
        
        if(typeof closeMenu === "function") closeMenu();
        alert(`🏗️ Chúc mừng! Bạn đã xây dựng thành công ${data.name}.`);
        
        if(typeof updateUI === "function") updateUI();
        renderMachines();
    } else {
        alert("💸 Bạn không đủ tiền để xây dựng nhà máy này!");
    }
}
