// 請將您的 Google Apps Script 部署後的 Web App URL 貼在這裡
// 例如：https://script.google.com/macros/s/AKfyc.../exec
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbw2LFPQBrs9zKP1Y1Ro-vZL14Z2srtnJQxxZS0Q8TIcJ860F4t4cZBwzwJnjkzaB5qjlA/exec";

async function fetchData() {
    const alertBox = document.getElementById('system-alert');
    if (!WEB_APP_URL) {
        alertBox.classList.remove('hidden');
        return;
    } else {
        alertBox.classList.add('hidden');
    }

    const tbody = document.getElementById('data-table-body');
    const btn = document.getElementById('refresh-btn');

    // UI Loading state
    btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> 載入中`;
    btn.disabled = true;
    tbody.innerHTML = `<tr><td colspan="5" class="p-12 text-center text-slate-400 font-bold"><i class="fas fa-spinner fa-spin mr-2 text-xl text-green-500"></i>正在從雲端抓取資料...</td></tr>`;

    try {
        const response = await fetch(WEB_APP_URL);
        const result = await response.json();

        if (result.status === "success") {
            // 處理舊訂單沒有 totalPrice 的狀況，自動從字串計算
            result.data.forEach(row => {
                if (row.totalPrice === undefined || row.totalPrice === '' || row.totalPrice == 0) {
                    row.totalPrice = calculateOrderPrice(row.items);
                }
            });

            renderTable(result.data);
            updateStats(result.data);
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        console.error(error);
        tbody.innerHTML = `<tr><td colspan="5" class="p-12 text-center text-red-500 font-bold bg-red-50"><i class="fas fa-times-circle mr-2"></i>載入失敗：${error.message || "網路錯誤或 CORS 問題"}</td></tr>`;
    } finally {
        btn.innerHTML = `<i class="fas fa-sync-alt"></i> 重新整理`;
        btn.disabled = false;
    }
}

function renderTable(data) {
    const tbody = document.getElementById('data-table-body');
    if (data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="p-12 text-center text-slate-400 font-medium">目前沒有任何訂單紀錄</td></tr>`;
        return;
    }

    // 反轉陣列讓最新資料在最上面
    const reversedData = [...data].reverse();

    tbody.innerHTML = reversedData.map(row => {
        // 確保評分顯示正確
        const rating = parseInt(row.rating) || 0;
        const stars = Array(5).fill(0).map((_, i) =>
            `<i class="fas fa-star ${i < rating ? 'text-amber-400' : 'text-slate-200'}"></i>`
        ).join('');

        // 處理時間格式
        let timeStr = "未知時間";
        try {
            timeStr = new Date(row.date).toLocaleString('zh-TW');
        } catch (e) { }

        const priceTag = `<span class="bg-rose-50 text-rose-600 px-3 py-1 rounded-full text-xs font-black whitespace-nowrap shadow-sm border border-rose-100 flex-shrink-0 ml-2"><i class="fas fa-dollar-sign mr-1"></i>${row.totalPrice}</span>`;

        return `
            <tr class="border-b border-slate-100 hover:bg-emerald-50/30 transition-colors group">
                <td class="px-6 py-5 text-sm text-slate-500 font-medium">${timeStr}</td>
                <td class="px-6 py-5 font-black text-slate-800">${row.nickname || '無名氏'}</td>
                <td class="px-6 py-5 text-sm text-emerald-700 font-bold leading-relaxed">
                    <div class="flex items-center justify-between gap-2">
                        <span>${row.items}</span>
                        ${priceTag}
                    </div>
                </td>
                <td class="px-6 py-5 text-xs flex gap-1 items-center h-full pt-6">${stars}</td>
                <td class="px-6 py-5 text-sm text-slate-600 italic">"${row.feedback || '無'}"</td>
            </tr>
        `;
    }).join('');
}

function updateStats(data) {
    document.getElementById('stat-orders').innerText = data.length;

    const feedbackCount = data.filter(d => d.feedback && d.feedback !== '無').length;
    document.getElementById('stat-feedback').innerText = feedbackCount;

    if (data.length > 0) {
        const totalRating = data.reduce((sum, row) => sum + (parseInt(row.rating) || 0), 0);
        document.getElementById('stat-rating').innerText = (totalRating / data.length).toFixed(1);
    } else {
        document.getElementById('stat-rating').innerText = '0.0';
    }

    const totalRevenue = data.reduce((sum, row) => sum + (parseInt(row.totalPrice) || 0), 0);
    document.getElementById('stat-revenue').innerText = `$${totalRevenue}`;
}

// 登入邏輯
function handleLogin() {
    const user = document.getElementById('login-username').value;
    const pass = document.getElementById('login-password').value;
    const errorMsg = document.getElementById('login-error');

    // 預設帳密 (實務上不建議寫死在前端，但此為簡易範例)
    if (user === 'admin' && pass === 'admin123') {
        // 登入成功
        errorMsg.classList.add('hidden');
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('admin-dashboard').classList.remove('hidden');
        // 登入後自動抓取資料
        fetchData();
    } else {
        // 登入失敗
        errorMsg.classList.remove('hidden');
    }
}

// 頁面載入時不自動抓取資料，等待登入後再抓取
// 移除原本的 window.onload = () => { fetchData(); };

// 菜單價格表 (用於舊訂單自動回推金額)
const itemPrices = {
    '白飯': 15, '五穀飯': 20, '炒飯': 40, '涼麵': 45, '麻醬麵': 50, '滷肉飯': 35,
    '糖醋排骨': 50, '宮保雞丁': 50, '清蒸鱸魚': 50, '舒肥義式香料雞胸肉': 50, '香煎檸檬鮭魚菲力': 50, '和風油醋涼拌海鮮': 50, '芋頭燉軟骨': 50, '南瓜蒸肉餅': 50, '日式厚切豬排': 50, '起司泡菜炒豬肉': 50, '美式肯瓊香料烤雞腿': 50, '菜飯(不要主食)': 0,
    '經典凱薩沙拉': 35, '鮮蝦洋芋沙拉': 35, '胡麻時蔬沙拉': 35, '義式油醋通心粉沙拉': 35,
    '蒜炒時蔬': 30, '菜脯蛋': 25, '涼拌海帶絲': 20, '培根高麗菜': 35, '水煮花椰菜': 30, '涼拌和風秋葵': 25, '醋拌黑木耳': 25, '清蒸玉米筍': 30, '清炒絲瓜': 30, '涼拌小黃瓜': 20, '乾煸四季豆': 35, '黃金泡菜': 30, '泰式酸辣青木瓜': 35, '酥炸雞蛋豆腐': 40, '柴魚燉蘿蔔': 25, '吻仔魚莧菜': 35, '滷油豆腐': 20,
    '味噌湯': 30, '玉米濃湯': 30, '剝皮辣椒雞湯': 30, '蘿蔔排骨湯': 30
};

function calculateOrderPrice(itemsStr) {
    if (!itemsStr) return 0;
    let total = 0;
    const parts = itemsStr.split(',');
    for (let part of parts) {
        part = part.trim();
        const match = part.match(/(.+)\s+x(\d+)/);
        if (match) {
            const name = match[1].trim();
            const qty = parseInt(match[2]);
            if (itemPrices[name] !== undefined) {
                total += itemPrices[name] * qty;
            }
        }
    }
    return total;
}
