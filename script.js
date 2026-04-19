// 請將您的 Google Apps Script 部署後的 Web App URL 貼在這裡
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbw2LFPQBrs9zKP1Y1Ro-vZL14Z2srtnJQxxZS0Q8TIcJ860F4t4cZBwzwJnjkzaB5qjlA/exec";

// Global State
const state = {
    nickname: '',
    gender: '',
    group: '',
    budget: '',
    currentStep: 0,
    cart: {}, // Format: { itemId: quantity }
    rating: 0
};

// Survey Questions Definition
const surveyData = [
    {
        id: 'nickname',
        type: 'input',
        title: '歡迎來到 FoodSnake！',
        subtitle: '首先，請問我們該如何稱呼您？',
        placeholder: '請輸入您的暱稱 (例如: 桃井的狗)'
    },
    {
        id: 'gender',
        type: 'select',
        title: '請問您的性別是？',
        subtitle: '這幫助我們初步估算基礎代謝與份量需求',
        options: [
            { val: 'male', label: '男性', icon: '👨' },
            { val: 'female', label: '女性', icon: '👩' },
            { val: 'other', label: '其他/不願透露', icon: '🧑' }
        ]
    },
    {
        id: 'group',
        type: 'select',
        title: '您認為自己屬於哪一種族群？',
        subtitle: '我們會根據您的族群推薦最合適的營養配比',
        options: [
            { val: 'enjoy', label: '開心享受族', icon: '🎉', desc: '美食至上，口味豐富' },
            { val: 'diet', label: '體重控制族', icon: '⚖️', desc: '低卡低脂，精算熱量' },
            { val: 'vegan', label: '素食族', icon: '🥬', desc: '無肉生活，植物性蛋白' },
            { val: 'youth', label: '青年族', icon: '🎓', desc: '高能量，飽足感十足' },
            { val: 'senior', label: '老人族', icon: '👴', desc: '好咀嚼，易消化吸收' },
            { val: 'health', label: '控油控鹽控糖族', icon: '🛡️', desc: '清淡養生，健康無負擔' }
        ]
    },
    {
        id: 'budget',
        type: 'select',
        title: '您這餐的預算大約是多少？',
        subtitle: '讓我們為您推薦符合預算的美味組合',
        options: [
            { val: '100', label: '100元以內', icon: '🪙', desc: '小資首選' },
            { val: '200', label: '200元以內', icon: '💵', desc: '標準享受' },
            { val: 'unlimited', label: '無上限', icon: '💎', desc: '極致豪華' }
        ]
    }
];

// Menu Data
const menuData = {
    staple: [
        { id: 's1', name: '白飯', price: 15, kcal: 280, type: 'staple' },
        { id: 's2', name: '五穀飯', price: 20, kcal: 220, type: 'staple' },
        { id: 's3', name: '炒飯', price: 40, kcal: 350, type: 'staple' },
        { id: 's4', name: '涼麵', price: 45, kcal: 300, type: 'staple' },
        { id: 's5', name: '麻醬麵', price: 50, kcal: 400, type: 'staple' },
        { id: 's6', name: '滷肉飯', price: 35, kcal: 380, type: 'staple' }
    ],
    main: [
        { id: 'm1', name: '糖醋排骨', price: 50, kcal: 450, type: 'main' },
        { id: 'm2', name: '宮保雞丁', price: 50, kcal: 380, type: 'main' },
        { id: 'm3', name: '清蒸鱸魚', price: 50, kcal: 250, type: 'main' },
        { id: 'm4', name: '舒肥義式香料雞胸肉', price: 50, kcal: 180, type: 'main' },
        { id: 'm5', name: '香煎檸檬鮭魚菲力', price: 50, kcal: 320, type: 'main' },
        { id: 'm6', name: '和風油醋涼拌海鮮', price: 50, kcal: 150, type: 'main' },
        { id: 'm7', name: '芋頭燉軟骨', price: 50, kcal: 360, type: 'main' },
        { id: 'm8', name: '南瓜蒸肉餅', price: 50, kcal: 280, type: 'main' },
        { id: 'm9', name: '日式厚切豬排', price: 50, kcal: 520, type: 'main' },
        { id: 'm10', name: '起司泡菜炒豬肉', price: 50, kcal: 410, type: 'main' },
        { id: 'm11', name: '美式肯瓊香料烤雞腿', price: 50, kcal: 390, type: 'main' },
        { id: 'm12', name: '菜飯(不要主食)', price: 0, kcal: 0, type: 'main' }
    ],
    salad: [
        { id: 'sl1', name: '經典凱薩沙拉', price: 35, kcal: 180, type: 'salad' },
        { id: 'sl2', name: '鮮蝦洋芋沙拉', price: 35, kcal: 220, type: 'salad' },
        { id: 'sl3', name: '胡麻時蔬沙拉', price: 35, kcal: 150, type: 'salad' },
        { id: 'sl4', name: '義式油醋通心粉沙拉', price: 35, kcal: 200, type: 'salad' }
    ],
    side: [
        { id: 'sd1', name: '蒜炒時蔬', price: 30, kcal: 80, type: 'side' },
        { id: 'sd2', name: '菜脯蛋', price: 25, kcal: 120, type: 'side' },
        { id: 'sd3', name: '涼拌海帶絲', price: 20, kcal: 45, type: 'side' },
        { id: 'sd4', name: '培根高麗菜', price: 35, kcal: 150, type: 'side' },
        { id: 'sd5', name: '水煮花椰菜', price: 30, kcal: 50, type: 'side' },
        { id: 'sd6', name: '涼拌和風秋葵', price: 25, kcal: 40, type: 'side' },
        { id: 'sd7', name: '醋拌黑木耳', price: 25, kcal: 35, type: 'side' },
        { id: 'sd8', name: '清蒸玉米筍', price: 30, kcal: 60, type: 'side' },
        { id: 'sd9', name: '清炒絲瓜', price: 30, kcal: 70, type: 'side' },
        { id: 'sd10', name: '涼拌小黃瓜', price: 20, kcal: 30, type: 'side' },
        { id: 'sd11', name: '乾煸四季豆', price: 35, kcal: 140, type: 'side' },
        { id: 'sd12', name: '黃金泡菜', price: 30, kcal: 80, type: 'side' },
        { id: 'sd13', name: '泰式酸辣青木瓜', price: 35, kcal: 65, type: 'side' },
        { id: 'sd14', name: '酥炸雞蛋豆腐', price: 40, kcal: 210, type: 'side' },
        { id: 'sd15', name: '柴魚燉蘿蔔', price: 25, kcal: 45, type: 'side' },
        { id: 'sd16', name: '吻仔魚莧菜', price: 35, kcal: 90, type: 'side' },
        { id: 'sd17', name: '滷油豆腐', price: 20, kcal: 110, type: 'side' }
    ],
    soup: [
        { id: 'sp1', name: '味噌湯', price: 30, kcal: 60, type: 'soup' },
        { id: 'sp2', name: '玉米濃湯', price: 30, kcal: 150, type: 'soup' },
        { id: 'sp3', name: '剝皮辣椒雞湯', price: 30, kcal: 120, type: 'soup' },
        { id: 'sp4', name: '蘿蔔排骨湯', price: 30, kcal: 110, type: 'soup' }
    ]
};

// Flatten menu for easy lookup
const allItems = [...menuData.staple, ...menuData.main, ...menuData.salad, ...menuData.side, ...menuData.soup];

// Navigation
const PAGE_IDS = ['landing-page', 'survey-flow', 'history-page', 'order-page'];

function switchPage(pageId) {
    PAGE_IDS.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            if (id === pageId) {
                el.classList.remove('hidden');
            } else {
                el.classList.add('hidden');
            }
        }
    });
    window.scrollTo(0, 0);
}

window.goHome = function () {
    switchPage('landing-page');
    const recSection = document.getElementById('recommendation-section');
    if (recSection) recSection.style.display = 'none';
}

window.startOrderFlow = function () {
    switchPage('survey-flow');
    state.currentStep = 0;

    // Clear previous state
    state.nickname = '';
    state.gender = '';
    state.group = '';
    state.budget = '';
    state.cart = {};

    const recSection = document.getElementById('recommendation-section');
    if (recSection) recSection.style.display = 'none';
    document.querySelectorAll('.recommendation-card').forEach(c => c.classList.remove('active'));

    renderSurveyStep();
}

// Survey Logic
function renderSurveyStep() {
    const stepData = surveyData[state.currentStep];
    const container = document.getElementById('survey-container');
    const btnNext = document.getElementById('btn-next');
    const btnPrev = document.getElementById('btn-prev');

    // Update progress
    document.getElementById('survey-step-text').innerText = `Step ${state.currentStep + 1} / ${surveyData.length}`;
    document.getElementById('survey-progress').style.width = `${((state.currentStep + 1) / surveyData.length) * 100}%`;

    // Toggle Prev Button
    if (state.currentStep === 0) {
        btnPrev.classList.add('hidden');
    } else {
        btnPrev.classList.remove('hidden');
    }

    // Render Content
    let html = `
        <div class="slide-up" key="${state.currentStep}">
            <h2 class="text-2xl sm:text-3xl font-black text-white mb-2 leading-tight">${stepData.title}</h2>
            <p class="text-emerald-300 font-bold text-sm sm:text-base mb-8">${stepData.subtitle}</p>
    `;

    if (stepData.type === 'input') {
        const val = state[stepData.id] || '';
        html += `
            <input type="text" id="survey-input" class="input-field" placeholder="${stepData.placeholder}" value="${val}" oninput="handleInput()">
        `;
        btnNext.disabled = !val;
    } else if (stepData.type === 'select') {
        html += `<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">`;
        stepData.options.forEach(opt => {
            const isSelected = state[stepData.id] === opt.val;
            html += `
                <div class="survey-option p-4 rounded-2xl cursor-pointer flex items-center gap-4 ${isSelected ? 'selected' : ''}" onclick="selectOption('${opt.val}')">
                    <div class="text-3xl w-14 h-14 rounded-xl flex justify-center items-center transition-all ${isSelected ? 'bg-emerald-500 text-white shadow-lg' : 'bg-white/10 text-emerald-100 group-hover:bg-white/20 border border-white/10'}">${opt.icon}</div>
                    <div>
                        <div class="font-black text-lg ${isSelected ? 'text-white' : 'text-emerald-50'}">${opt.label}</div>
                        ${opt.desc ? `<div class="text-xs ${isSelected ? 'text-emerald-100' : 'text-emerald-100/60'} font-medium mt-1">${opt.desc}</div>` : ''}
                    </div>
                </div>
            `;
        });
        html += `</div>`;
        btnNext.disabled = !state[stepData.id];
    }

    html += `</div>`;
    container.innerHTML = html;

    // Change next button text on last step
    if (state.currentStep === surveyData.length - 1) {
        btnNext.innerText = "完成並前往點餐";
    } else {
        btnNext.innerText = "下一步";
    }

    // Auto focus input if it's input step
    if (stepData.type === 'input') {
        setTimeout(() => {
            const input = document.getElementById('survey-input');
            if (input) input.focus();
        }, 100);
    }
}

window.handleInput = function () {
    const val = document.getElementById('survey-input').value.trim();
    state[surveyData[state.currentStep].id] = val;
    document.getElementById('btn-next').disabled = val.length === 0;
}

window.selectOption = function (val) {
    state[surveyData[state.currentStep].id] = val;
    renderSurveyStep(); // Re-render to show selection
}

window.nextSurvey = function () {
    if (state.currentStep < surveyData.length - 1) {
        state.currentStep++;
        renderSurveyStep();
    } else {
        finishSurvey();
    }
}

window.prevSurvey = function () {
    if (state.currentStep > 0) {
        state.currentStep--;
        renderSurveyStep();
    }
}

// Checkout & Rendering
function finishSurvey() {
    switchPage('order-page');

    // Update Header
    document.getElementById('display-nickname').innerText = state.nickname;
    document.title = "FoodSnake - " + state.nickname + "的專屬點餐";

    // Convert group to label
    const groupLabel = surveyData.find(q => q.id === 'group').options.find(o => o.val === state.group).label;
    const budgetLabel = surveyData.find(q => q.id === 'budget').options.find(o => o.val === state.budget).label;
    document.getElementById('display-tags').innerText = `${groupLabel} | ${budgetLabel}`;

    // 時間與預算判斷
    const currentHour = new Date().getHours();
    const timePeriod = (currentHour >= 6 && currentHour < 18) ? 'lunch' : 'dinner';
    
    // 更新介面上的用餐時段文字
    const mealTimeElement = document.getElementById('display-meal-time');
    if (mealTimeElement) {
        mealTimeElement.innerText = (timePeriod === 'lunch') ? '午餐' : '晚餐';
    }

    const profileKey = `${state.group}_${state.gender}_${timePeriod}_${state.budget}`;

    const packs = {
        // 1. 開心享受族 (enjoy)
        'enjoy_male_lunch_100': ['s6', 'm2', 'sd10'],
        'enjoy_male_lunch_200': ['s3', 'm9', 'sd4', 'sp2'],
        'enjoy_male_lunch_unlimited': ['s6', 'm9', 'sd14', 'sl1', 'sp3'],
        'enjoy_male_dinner_100': ['s5', 'm1'],
        'enjoy_male_dinner_200': ['s6', 'm10', 'sd14', 'sp3'],
        'enjoy_male_dinner_unlimited': ['s3', 'm1', 'm10', 'sd4', 'sl2', 'sp2'],
        'enjoy_female_lunch_100': ['s4', 'm2'],
        'enjoy_female_lunch_200': ['s5', 'm1', 'sl1', 'sp2'],
        'enjoy_female_lunch_unlimited': ['s3', 'm5', 'sd12', 'sl2', 'sp3'],
        'enjoy_female_dinner_100': ['s6', 'm7'],
        'enjoy_female_dinner_200': ['s3', 'm2', 'sd12', 'sp3'],
        'enjoy_female_dinner_unlimited': ['s5', 'm10', 'sd14', 'sl4', 'sp2'],
        'enjoy_other_lunch_100': ['s1', 'm1', 'sd3'],
        'enjoy_other_lunch_200': ['s6', 'm11', 'sd11', 'sp1'],
        'enjoy_other_lunch_unlimited': ['s3', 'm9', 'sd13', 'sl1', 'sp3'],
        'enjoy_other_dinner_100': ['s5', 'm8'],
        'enjoy_other_dinner_200': ['s5', 'm7', 'sd13', 'sp4'],
        'enjoy_other_dinner_unlimited': ['s6', 'm10', 'sd14', 'sl3', 'sp2'],

        // 2. 體重控制族 (diet)
        'diet_male_lunch_100': ['s2', 'm4', 'sd10'],
        'diet_male_lunch_200': ['s2', 'm4', 'sd5', 'sp4'],
        'diet_male_lunch_unlimited': ['s2', 'm4', 'sd5', 'sl3', 'sp4'],
        'diet_male_dinner_100': ['s4', 'm3'],
        'diet_male_dinner_200': ['s4', 'm3', 'sd7', 'sp1'],
        'diet_male_dinner_unlimited': ['s2', 'm6', 'sd6', 'sl4', 'sp1'],
        'diet_female_lunch_100': ['s4', 'm6'],
        'diet_female_lunch_200': ['s4', 'm6', 'sd10', 'sp1'],
        'diet_female_lunch_unlimited': ['m12', 'm3', 'sd5', 'sl3', 'sp1'],
        'diet_female_dinner_100': ['s2', 'm4'],
        'diet_female_dinner_200': ['m12', 'm4', 'sl3', 'sp4'],
        'diet_female_dinner_unlimited': ['s2', 'm4', 'sd6', 'sl2', 'sp4'],
        'diet_other_lunch_100': ['s2', 'm3'],
        'diet_other_lunch_200': ['s2', 'm5', 'sd6', 'sp4'],
        'diet_other_lunch_unlimited': ['m12', 'm5', 'sd3', 'sl1', 'sp1'],
        'diet_other_dinner_100': ['s4', 'm4'],
        'diet_other_dinner_200': ['s4', 'm4', 'sd7', 'sp1'],
        'diet_other_dinner_unlimited': ['s2', 'm3', 'sd7', 'sl4', 'sp4'],

        // 3. 素食族 (vegan) - 無預設主菜，自動帶入 m12
        'vegan_male_lunch_100': ['s5', 'sd2', 'sd3', 'm12'],
        'vegan_male_lunch_200': ['s5', 'sd2', 'sd14', 'sp1', 'm12'],
        'vegan_male_lunch_unlimited': ['s5', 'sd2', 'sd14', 'sl1', 'sp1', 'm12'],
        'vegan_male_dinner_100': ['s2', 'sd17', 'sd1', 'm12'],
        'vegan_male_dinner_200': ['s2', 'sl4', 'sd17', 'sp4', 'm12'],
        'vegan_male_dinner_unlimited': ['s2', 'sd2', 'sd14', 'sl3', 'sp4', 'm12'],
        'vegan_female_lunch_100': ['s4', 'sd2', 'sd7', 'm12'],
        'vegan_female_lunch_200': ['s4', 'sl3', 'sd2', 'sp1', 'm12'],
        'vegan_female_lunch_unlimited': ['s4', 'sl3', 'sd2', 'sd14', 'sp1', 'm12'],
        'vegan_female_dinner_100': ['s2', 'sd1', 'sd10', 'm12'],
        'vegan_female_dinner_200': ['s2', 'sd1', 'sd14', 'sp4', 'm12'],
        'vegan_female_dinner_unlimited': ['s2', 'sd9', 'sd14', 'sl4', 'sp4', 'm12'],
        'vegan_other_lunch_100': ['s5', 'sd17', 'sd6', 'm12'],
        'vegan_other_lunch_200': ['s5', 'sl1', 'sd17', 'sp1', 'm12'],
        'vegan_other_lunch_unlimited': ['s5', 'sl1', 'sd2', 'sd14', 'sp1', 'm12'],
        'vegan_other_dinner_100': ['s2', 'sd8', 'sd3', 'm12'],
        'vegan_other_dinner_200': ['s2', 'sd8', 'sd2', 'sp4', 'm12'],
        'vegan_other_dinner_unlimited': ['s2', 'sd8', 'sd2', 'sl3', 'sp4', 'm12'],

        // 4. 青年族 (youth)
        'youth_male_lunch_100': ['s3', 'm2'],
        'youth_male_lunch_200': ['s3', 'm9', 'sd11', 'sp2'],
        'youth_male_lunch_unlimited': ['s3', 'm9', 'm10', 'sd4', 'sp2'],
        'youth_male_dinner_100': ['s6', 'm11'],
        'youth_male_dinner_200': ['s6', 'm11', 'sd4', 'sp3'],
        'youth_male_dinner_unlimited': ['s6', 'm11', 'm1', 'sd14', 'sp3'],
        'youth_female_lunch_100': ['s3', 'm1'],
        'youth_female_lunch_200': ['s3', 'm10', 'sl2', 'sp2'],
        'youth_female_lunch_unlimited': ['s3', 'm10', 'm1', 'sl1', 'sp2'],
        'youth_female_dinner_100': ['s6', 'm1'],
        'youth_female_dinner_200': ['s6', 'm1', 'sd11', 'sp3'],
        'youth_female_dinner_unlimited': ['s6', 'm1', 'm11', 'sd12', 'sp3'],
        'youth_other_lunch_100': ['s6', 'm2', 'sd10'],
        'youth_other_lunch_200': ['s6', 'm2', 'sd14', 'sp2'],
        'youth_other_lunch_unlimited': ['s3', 'm2', 'm10', 'sl2', 'sp2'],
        'youth_other_dinner_100': ['s3', 'm7'],
        'youth_other_dinner_200': ['s3', 'm7', 'sd4', 'sp3'],
        'youth_other_dinner_unlimited': ['s3', 'm7', 'm1', 'sd11', 'sp3'],

        // 5. 老人族 (senior)
        'senior_male_lunch_100': ['s1', 'm8', 'sd3'],
        'senior_male_lunch_200': ['s1', 'm8', 'sd9', 'sp4'],
        'senior_male_lunch_unlimited': ['s1', 'm8', 'm3', 'sd9', 'sp4'],
        'senior_male_dinner_100': ['s2', 'm3', 'sd10'],
        'senior_male_dinner_200': ['s2', 'm3', 'sd15', 'sp1'],
        'senior_male_dinner_unlimited': ['s2', 'm3', 'sd16', 'sd15', 'sp1'],
        'senior_female_lunch_100': ['s1', 'm3', 'sd7'],
        'senior_female_lunch_200': ['s1', 'm3', 'sd16', 'sp4'],
        'senior_female_lunch_unlimited': ['s1', 'm3', 'm4', 'sd16', 'sp4'],
        'senior_female_dinner_100': ['m12', 'm8', 'sd6'],
        'senior_female_dinner_200': ['m12', 'm8', 'sd15', 'sp1'],
        'senior_female_dinner_unlimited': ['s2', 'm8', 'sd15', 'sd16', 'sp1'],
        'senior_other_lunch_100': ['s2', 'm7', 'sd10'],
        'senior_other_lunch_200': ['s2', 'm7', 'sd9', 'sp4'],
        'senior_other_lunch_unlimited': ['s1', 'm7', 'm8', 'sd9', 'sp4'],
        'senior_other_dinner_100': ['s1', 'm3', 'sd3'],
        'senior_other_dinner_200': ['s1', 'm3', 'sd16', 'sp1'],
        'senior_other_dinner_unlimited': ['s2', 'm3', 'm8', 'sd16', 'sp1'],

        // 6. 控油控鹽控糖族 (health)
        'health_male_lunch_100': ['s2', 'm5'],
        'health_male_lunch_200': ['s2', 'm5', 'sd6', 'sp4'],
        'health_male_lunch_unlimited': ['s2', 'm5', 'sd6', 'sd8', 'sp4'],
        'health_male_dinner_100': ['s2', 'm3', 'sd3'],
        'health_male_dinner_200': ['s2', 'm3', 'sd1', 'sp1'],
        'health_male_dinner_unlimited': ['s2', 'm3', 'sd1', 'sd3', 'sp1'],
        'health_female_lunch_100': ['m12', 'm4', 'sd5'],
        'health_female_lunch_200': ['m12', 'm4', 'sd5', 'sp4'],
        'health_female_lunch_unlimited': ['s2', 'm4', 'sd5', 'sd6', 'sp4'],
        'health_female_dinner_100': ['s2', 'm6', 'sd3'],
        'health_female_dinner_200': ['s2', 'm6', 'sd3', 'sp1'],
        'health_female_dinner_unlimited': ['m12', 'm6', 'sd3', 'sd10', 'sp1'],
        'health_other_lunch_100': ['s2', 'm3', 'sd8'],
        'health_other_lunch_200': ['s2', 'm3', 'sd8', 'sp4'],
        'health_other_lunch_unlimited': ['s2', 'm3', 'sd8', 'sd5', 'sp4'],
        'health_other_dinner_100': ['m12', 'm5', 'sd1'],
        'health_other_dinner_200': ['m12', 'm5', 'sd1', 'sp1'],
        'health_other_dinner_unlimited': ['s2', 'm5', 'sd1', 'sd7', 'sp1']
    };

    state.cart = {}; // 開始時清空購物車
    const pack = packs[profileKey] || [];
    
    // 渲染推薦組合（不直接加入購物車）
    renderRecommendations(pack);

    renderMenu();
}

function renderRecommendations(basePack) {
    const section = document.getElementById('recommendation-section');
    const container = document.getElementById('recommendation-cards');
    if (!section || !container) return;

    section.style.display = 'block';

    const baseItems = basePack.map(id => allItems.find(i => i.id === id)).filter(Boolean);
    
    // 根據基底組合生成三種變體
    const variations = [
        {
            id: 'variant-classic',
            title: '「經典招牌」',
            subtitle: '最受歡迎的黃金比例',
            icon: 'fa-crown',
            color: 'from-amber-400 to-orange-500',
            items: basePack,
            badge: '人氣首選'
        },
        {
            id: 'variant-light',
            title: '「輕盈少負擔」',
            subtitle: '熱量更低，清爽無壓力',
            icon: 'fa-leaf',
            color: 'from-emerald-400 to-teal-500',
            items: generateVariation(basePack, 'light'),
            badge: '健康推薦'
        },
        {
            id: 'variant-hearty',
            title: '「飽足大滿貫」',
            subtitle: '份量十足，能量大滿足',
            icon: 'fa-bolt',
            color: 'from-blue-500 to-indigo-600',
            items: generateVariation(basePack, 'hearty'),
            badge: '份量加倍'
        }
    ];

    let html = '';
    variations.forEach(v => {
        const itemsDetail = v.items.map(id => allItems.find(i => i.id === id)).filter(Boolean);
        const totalKcal = itemsDetail.reduce((sum, item) => sum + item.kcal, 0);
        const totalPrice = itemsDetail.reduce((sum, item) => sum + item.price, 0);
        const itemsNames = itemsDetail.map(i => i.name).join('、');

        html += `
            <div onclick="applyRecommendation('${v.id}', ${JSON.stringify(v.items).replace(/"/g, '&quot;')})" 
                 class="recommendation-card p-6 rounded-[2rem] flex flex-col justify-between h-full group">
                <div class="relative z-10">
                    <div class="flex justify-between items-start mb-4">
                        <div class="w-12 h-12 rounded-2xl bg-gradient-to-br ${v.color} flex items-center justify-center text-white text-xl shadow-lg transform group-hover:rotate-6 transition-transform">
                            <i class="fas ${v.icon}"></i>
                        </div>
                        <span class="text-[10px] font-black uppercase tracking-widest bg-white/10 text-white/80 px-2 py-1 rounded-md border border-white/10">${v.badge}</span>
                    </div>
                    <h4 class="text-xl font-black text-white mb-1">${v.title}</h4>
                    <p class="text-emerald-300/70 text-xs font-bold mb-4">${v.subtitle}</p>
                    
                    <div class="space-y-2 mb-6">
                        <p class="text-white/90 text-sm font-medium leading-relaxed">
                            <i class="fas fa-utensils mr-2 text-emerald-400 text-xs"></i>${itemsNames}
                        </p>
                    </div>
                </div>

                <div class="relative z-10 pt-4 border-t border-white/10 flex justify-between items-end">
                    <div>
                        <p class="text-white/40 text-[10px] font-black uppercase">估計熱量</p>
                        <p class="text-emerald-400 font-black text-lg">${totalKcal} <span class="text-xs">kcal</span></p>
                    </div>
                    <div class="text-right">
                        <p class="text-white/40 text-[10px] font-black uppercase">組合優惠價</p>
                        <p class="text-white font-black text-2xl">$${totalPrice}</p>
                    </div>
                </div>
                
                <div class="absolute bottom-4 right-4">
                    <div class="check-circle w-8 h-8 rounded-full flex items-center justify-center">
                        <i class="check-icon fas fa-check text-sm font-black"></i>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function generateVariation(basePack, type) {
    // 簡單的變體邏輯
    return basePack.map(id => {
        const item = allItems.find(i => i.id === id);
        if (!item) return id;

        // 如果是素食族，不更換主菜（因為本來就是 m12）
        if (state.group === 'vegan' && item.type === 'main') return id;

        if (type === 'light') {
            if (item.type === 'staple') return 's2'; // 五穀飯
            if (item.type === 'main' && item.kcal > 300) return 'm4'; // 換成舒肥雞胸
            if (item.type === 'side' && item.kcal > 100) return 'sd5'; // 換成水煮花椰菜
        } else if (type === 'hearty') {
            if (item.type === 'staple' && item.kcal < 300) return 's3'; // 換成炒飯
            if (item.type === 'main' && item.kcal < 300) return 'm9'; // 換成豬排
        }
        return id;
    });
}

window.applyRecommendation = function(divId, items) {
    // 清空現有購物車
    state.cart = {};
    
    // 加入推薦品項
    items.forEach(id => {
        state.cart[id] = 1;
    });

    // 重新渲染選單與購物車
    renderMenu();

    // 視覺回饋：高亮選中的卡片
    document.querySelectorAll('.recommendation-card').forEach(card => {
        card.classList.remove('active');
    });
    // 因為是用 onclick 傳入數據，這裡我們透過 event.currentTarget 來抓取 element 較精準
    const clickedElement = event.currentTarget;
    if (clickedElement) {
        clickedElement.classList.add('active');
    }

    // 捲動到選單區塊，讓使用者知道已經加入了
    document.getElementById('menu-container').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderMenuCategory(title, icon, items) {
    let html = `
        <div class="mb-8 slide-up">
            <h3 class="font-black text-xl text-white mb-4 flex items-center"><i class="${icon} text-emerald-400 mr-2"></i>${title}</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
    `;

    items.forEach(item => {
        const qty = state.cart[item.id] || 0;

        const displayName = item.name.length > 5
            ? `<marquee scrollamount="3" class="font-bold text-white text-lg mb-1" behavior="scroll" direction="left">${item.name}</marquee>`
            : `<h4 class="font-bold text-white text-lg mb-1 truncate">${item.name}</h4>`;

        html += `
            <div class="p-4 sm:p-5 rounded-2xl shadow-lg border backdrop-blur-md transition-all flex flex-row justify-between items-center gap-3 hover:bg-white/10 ${qty > 0 ? 'border-emerald-400 bg-emerald-500/20 shadow-[0_0_15px_rgba(52,211,153,0.2)]' : 'border-white/10 bg-white/5'}">
                <div class="flex-1 min-w-0 pr-2 overflow-hidden">
                    ${displayName}
                    <p class="text-sm text-emerald-100/70 font-medium">${item.kcal} kcal | <span class="font-black text-emerald-300">$${item.price}</span></p>
                </div>
                <div class="flex items-center justify-center gap-2 bg-black/20 rounded-full p-1 border border-white/10 shrink-0 shadow-inner">
                    <button onclick="updateCart('${item.id}', -1)" class="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 active:scale-95 transition-all shadow-sm ${qty === 0 ? 'opacity-30 cursor-not-allowed' : ''}" ${qty === 0 ? 'disabled' : ''}>
                        <i class="fas fa-minus text-sm"></i>
                    </button>
                    <input type="number" min="0" max="67" value="${qty}" onchange="setCartQuantity('${item.id}', this.value)" onclick="this.select()" class="font-black text-white w-12 text-center text-lg bg-transparent border-none focus:outline-none focus:ring-0 p-0 m-0 hide-arrows">
                    <button onclick="updateCart('${item.id}', 1)" class="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center hover:bg-emerald-400 active:scale-95 transition-all shadow-sm ${qty >= 67 ? 'opacity-50 cursor-not-allowed hover:bg-emerald-500' : ''}" ${qty >= 67 ? 'disabled' : ''}>
                        <i class="fas fa-plus text-sm"></i>
                    </button>
                </div>
            </div>
        `;
    });

    html += `</div></div>`;
    return html;
}

window.updateCart = function (id, change) {
    if (!state.cart[id]) state.cart[id] = 0;
    
    let newQty = state.cart[id] + change;
    
    // 上限 67 份
    if (newQty > 67) newQty = 67;

    if (newQty <= 0) {
        delete state.cart[id];
    } else {
        state.cart[id] = newQty;
    }

    renderMenu(); // Re-render to update quantities
}

window.setCartQuantity = function (id, value) {
    let qty = parseInt(value, 10);
    
    if (isNaN(qty) || qty <= 0) {
        delete state.cart[id];
    } else {
        // 上限 67 份
        if (qty > 67) qty = 67;
        state.cart[id] = qty;
    }
    renderMenu();
}

function updateCartSummary() {
    let totalItems = 0;
    let totalPrice = 0;
    let cartHtml = '';

    for (const [id, qty] of Object.entries(state.cart)) {
        const item = allItems.find(i => i.id === id);
        if (item) {
            totalItems += qty;
            totalPrice += item.price * qty;

            const cartDisplayName = item.name.length > 6
                ? `<marquee scrollamount="3" class="font-bold text-white text-sm leading-tight mb-1" behavior="scroll" direction="left">${item.name}</marquee>`
                : `<p class="font-bold text-white text-sm leading-tight mb-1 truncate">${item.name}</p>`;

            cartHtml += `
                <div class="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/10 fade-in hover:bg-white/10 transition-colors">
                    <div class="flex-1 min-w-0 pr-2 overflow-hidden">
                        ${cartDisplayName}
                        <p class="text-xs text-emerald-300 font-bold">$${item.price} x ${qty}</p>
                    </div>
                    <span class="font-black text-white">$${item.price * qty}</span>
                </div>
            `;
        }
    }

    if (cartHtml === '') {
        cartHtml = `<p class="text-sm text-white/50 text-center py-10 font-medium border-2 border-dashed border-white/20 rounded-xl">尚未選擇餐點</p>`;
    }

    const listContainer = document.getElementById('cart-list-container');
    if (listContainer) listContainer.innerHTML = cartHtml;

    document.getElementById('cart-count').innerText = totalItems;
    document.getElementById('cart-total-price').innerText = totalPrice;
    return totalPrice;
}

function renderMenu() {
    const container = document.getElementById('menu-container');

    let html = '';
    html += renderMenuCategory('能量基底 (必選)', 'fas fa-bowl-rice', menuData.staple);
    html += renderMenuCategory('核心主菜 (必選)', 'fas fa-drumstick-bite', menuData.main);
    html += renderMenuCategory('沙拉 (選填)', 'fas fa-seedling', menuData.salad);
    html += renderMenuCategory('精選配菜 (必選)', 'fas fa-leaf', menuData.side);
    html += renderMenuCategory('湯品 (選填)', 'fas fa-mug-hot', menuData.soup);

    container.innerHTML = html;

    updateCartSummary();
}

window.processCheckout = function () {
    // Validation: Must have at least 1 staple, 1 main, and 1 side
    let hasStaple = false;
    let hasSide = false;
    let hasMain = false;

    for (const id of Object.keys(state.cart)) {
        const item = allItems.find(i => i.id === id);
        if (item) {
            if (item.type === 'staple' || id === 'm12') hasStaple = true;
            if (item.type === 'side' || item.type === 'salad') hasSide = true;
            if (item.type === 'main') hasMain = true;
        }
    }

    if (!hasStaple || !hasMain || (!hasSide && state.budget !== '100')) {
        alert("點餐規則：訂單必須至少包含【一樣基底】、【一樣主菜】與【一樣配菜】（100元小資方案可免配菜），請再次確認您的餐點唷！");
        return;
    }

    const totalPrice = updateCartSummary();

    // Prepare order data to save to History
    const orderItems = [];
    for (const [id, qty] of Object.entries(state.cart)) {
        const item = allItems.find(i => i.id === id);
        if (item) {
            orderItems.push(`${item.name} x${qty}`);
        }
    }

    const newOrder = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        nickname: state.nickname,
        items: orderItems.join(', '),
        totalPrice: totalPrice,
        reviewed: false
    };

    let history = JSON.parse(localStorage.getItem('foodsnake_history') || '[]');
    history.push(newOrder);
    localStorage.setItem('foodsnake_history', JSON.stringify(history));

    // Show alert modal
    document.getElementById('alert-total').innerText = totalPrice;
    document.getElementById('alert-modal').classList.remove('hidden');

    // Clear cart for next order
    state.cart = {};
    updateCartSummary();
}

// 歷史訂單相關功能
window.openHistoryPage = function () {
    switchPage('history-page');
    renderHistory();
}

function renderHistory() {
    const history = JSON.parse(localStorage.getItem('foodsnake_history') || '[]');
    const container = document.getElementById('history-container');
    
    if (history.length === 0) {
        container.innerHTML = `
            <div class="bg-white p-10 rounded-[2rem] shadow-sm border border-slate-100 text-center">
                <div class="w-20 h-20 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">
                    <i class="fas fa-receipt"></i>
                </div>
                <h3 class="text-xl font-bold text-slate-700 mb-2">尚無歷史紀錄</h3>
                <p class="text-slate-500 text-sm">您的點餐紀錄會顯示在這裡唷！</p>
            </div>
        `;
        return;
    }

    // 最新訂單排最上面
    const sortedHistory = [...history].reverse();

    let html = '';
    sortedHistory.forEach(order => {
        const timeStr = new Date(order.date).toLocaleString('zh-TW', {
            year: 'numeric', month: '2-digit', day: '2-digit', 
            hour: '2-digit', minute: '2-digit'
        });
        
        html += `
            <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:shadow-md transition-shadow">
                <div class="flex-1">
                    <div class="flex items-center gap-2 mb-2">
                        <span class="text-xs text-slate-400 font-bold bg-slate-100 px-2 py-1 rounded">${timeStr}</span>
                        <span class="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">點餐人：${order.nickname}</span>
                    </div>
                    <p class="text-slate-800 font-bold mb-2 leading-relaxed">${order.items}</p>
                    <p class="text-rose-500 font-black"><i class="fas fa-dollar-sign mr-1"></i>${order.totalPrice}</p>
                </div>
                <div class="shrink-0 w-full sm:w-auto">
                    ${order.reviewed 
                        ? `<button class="w-full sm:w-auto px-6 py-3 bg-slate-100 text-slate-400 rounded-full text-sm font-bold cursor-not-allowed border border-slate-200"><i class="fas fa-check-circle mr-1"></i>已填寫心得</button>`
                        : `<button onclick="openFeedback('${order.id}')" class="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-400 hover:from-amber-400 hover:to-orange-300 text-white rounded-full text-sm font-bold shadow-md shadow-amber-200 transition-all active:scale-95"><i class="fas fa-pen mr-1"></i>填寫心得</button>`
                    }
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

let currentReviewOrderId = null;

window.openFeedback = function(orderId) {
    currentReviewOrderId = orderId;
    state.rating = 0;
    document.getElementById('feedback-text').value = '';
    window.setFeedbackRating(0); // 重設星星
    document.getElementById('feedback-modal').classList.remove('hidden');
}

window.setFeedbackRating = function (stars) {
    state.rating = stars;
    const btns = document.querySelectorAll('.star-btn');
    btns.forEach((btn, index) => {
        if (index < stars) {
            btn.classList.add('text-amber-400');
            btn.classList.remove('text-slate-200');
        } else {
            btn.classList.remove('text-amber-400');
            btn.classList.add('text-slate-200');
        }
    });
}

window.submitFeedback = async function () {
    if (state.rating === 0) {
        alert("請先點擊星星給予評分唷！");
        return;
    }

    if (!currentReviewOrderId) return;

    let history = JSON.parse(localStorage.getItem('foodsnake_history') || '[]');
    const orderIndex = history.findIndex(o => o.id === currentReviewOrderId);
    if (orderIndex === -1) return;
    
    const order = history[orderIndex];
    const text = document.getElementById('feedback-text').value.trim();

    const record = {
        date: order.date,
        nickname: order.nickname,
        items: order.items,
        rating: state.rating,
        feedback: text || '無',
        totalPrice: order.totalPrice
    };

    const btn = document.querySelector('#feedback-modal button');
    const originalText = btn.innerText;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>上傳資料中...';
    btn.disabled = true;

    try {
        if (WEB_APP_URL && WEB_APP_URL !== "在此輸入您的AppScript_URL") {
            // 傳送資料到 Google Apps Script
            await fetch(WEB_APP_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "text/plain;charset=utf-8",
                },
                body: JSON.stringify(record)
            });
        }
        
        // 標記為已填寫
        history[orderIndex].reviewed = true;
        localStorage.setItem('foodsnake_history', JSON.stringify(history));

        document.getElementById('feedback-modal').classList.add('hidden');
        document.getElementById('success-modal').classList.remove('hidden');
        renderHistory(); // 更新畫面狀態

    } catch (err) {
        alert("上傳失敗，請檢查網路連線後再試一次！");
        console.error(err);
    } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
}
