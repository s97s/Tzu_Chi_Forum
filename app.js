// ===== 全域變數 =====
let currentLang = 'zh-TW'; // 預設語言
let siteData = {}; // 用來儲存從 data.json 讀取的網站所有內容

// ===== HTML 元素抓取 =====
const heroTitle = document.querySelector('#hero h1'); 
const heroSubtitle = document.getElementById('hero-subtitle');
const heroEventTime = document.getElementById('hero-event-time');
const heroLocation = document.getElementById('hero-location');
const introductionText = document.getElementById('introduction-text');
const organizersContainer = document.getElementById('organizers-container');
const agendaContainer = document.getElementById('agenda-container');

/**
 * 主要的渲染函式
 * @param {string} lang - 要渲染的語言代碼 (e.g., 'zh-TW')
 */
function renderPage(lang) {
    if (!siteData || Object.keys(siteData).length === 0) {
        console.error("網站資料尚未載入！");
        return;
    }

    // 1. 渲染靜態文字 (標題、導航、頁尾)
    document.getElementById('page-title').textContent = siteData.site.page_title[lang];
    document.getElementById('header-title').textContent = siteData.site.header_title[lang];
    document.querySelector('[data-translate="nav-about"]').textContent = siteData.site.nav_about[lang];
    document.querySelector('[data-translate="nav-organizer"]').textContent = siteData.site.nav_organizer[lang];
    document.querySelector('[data-translate="nav-agenda"]').textContent = siteData.site.nav_agenda[lang];
    document.querySelector('[data-translate="footer-copyright"]').textContent = siteData.site.footer_copyright[lang];

    // 2. 渲染 Hero 區塊
    if (heroTitle) heroTitle.textContent = siteData.hero.title[lang];
    if (heroSubtitle) heroSubtitle.textContent = siteData.hero.subtitle[lang];
    if (heroEventTime) heroEventTime.innerHTML = siteData.hero.event_time[lang];
    if (heroLocation) heroLocation.innerHTML = siteData.hero.location[lang];

    // 3. 渲染 About 區塊
    document.querySelector('[data-translate="about-heading"]').textContent = siteData.about.heading[lang];
    if (introductionText) introductionText.innerHTML = siteData.about.text[lang];

    // 4. 渲染主辦單位
    renderOrganizers(lang);

    // 5. 渲染議程
    renderAgenda(lang);
    
    console.log(`頁面已更新為 ${lang} 語言`);
}

/**
 * 渲染主辦單位區塊
 * @param {string} lang 
 */
function renderOrganizers(lang) {
    document.querySelector('[data-translate="organizer-heading"]').textContent = siteData.organizers.heading[lang];
    
    if (!organizersContainer) return;
    organizersContainer.innerHTML = ''; // 清空舊內容

    siteData.organizers.list.forEach(organizer => {
        const nameText = organizer.name[lang] || organizer.name.en;
        const typeText = organizer.type[lang] || organizer.type.en;

        const organizerCard = document.createElement('div');
        organizerCard.className = 'bg-card-light dark:bg-card-dark p-6 rounded-lg shadow-md flex flex-col items-center text-center';
        
        organizerCard.innerHTML = `
            <img src="${organizer.logo}" alt="${nameText}" class="w-24 h-24 object-contain mb-4 rounded-full">
            <h3 class="text-base font-semibold text-heading-light dark:text-heading-dark">${nameText}</h3>
            <p class="text-sm text-primary">${typeText}</p>
        `;
        organizersContainer.appendChild(organizerCard);
    });
}

/**
 * 渲染議程區塊
 * @param {string} lang 
 */
function renderAgenda(lang) {
    document.querySelector('[data-translate="agenda-heading"]').textContent = siteData.agenda.heading[lang];

    if (!agendaContainer) return;
    agendaContainer.innerHTML = ''; // 清空舊內容

    const agendaByDate = siteData.agenda.items.reduce((acc, item) => {
        const date = item.event_date;
        if (!acc[date]) {
            acc[date] = [];
        }
        acc[date].push(item);
        return acc;
    }, {});

    const dates = Object.keys(agendaByDate).sort();

    const tabContainer = document.createElement('div');
    tabContainer.className = "border-b border-border-light dark:border-border-dark flex justify-center space-x-4 sm:space-x-8";
    tabContainer.setAttribute('role', 'tablist');

    const contentContainer = document.createElement('div');
    contentContainer.className = 'mt-12 space-y-8';

    dates.forEach((date, index) => {
        const dateObj = new Date(date + 'T00:00:00'); // 確保時區一致
        const dateString = dateObj.toLocaleDateString(lang, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        
        const tabButton = document.createElement('button');
        tabButton.className = `px-4 py-2 text-lg font-semibold border-b-2 transition-colors`;
        tabButton.setAttribute('role', 'tab');
        tabButton.textContent = dateString; // e.g., "Thursday, December 4"
        
        const panelId = `panel-${index}`;
        tabButton.setAttribute('aria-controls', panelId);

        tabContainer.appendChild(tabButton);

        const tabPanel = document.createElement('div');
        tabPanel.id = panelId;
        tabPanel.setAttribute('role', 'tabpanel');
        
        const itemsContainer = document.createElement('div');
        itemsContainer.className = 'flex flex-col gap-4';

        agendaByDate[date].forEach(item => {
            const itemCard = document.createElement('div');
            itemCard.className = 'grid grid-cols-1 md:grid-cols-12 gap-4 items-start bg-card-light dark:bg-card-dark p-4 rounded-lg shadow-sm border border-border-light dark:border-border-dark';

            const sessionTitle = item.session_title[lang] || item.session_title.en;
            const sessionType = item.session_type[lang] || item.session_type.en;

            const speakersHTML = item.speakers[lang] || item.speakers.en || "";

            itemCard.innerHTML = `
                <div class="md:col-span-2 text-primary font-bold">${item.start_time} - ${item.end_time}</div>
                <div class="md:col-span-3 font-semibold">${sessionTitle}</div>
                <div class="md:col-span-3 font-semibold">${sessionType}</div>
                <div class="md:col-span-4 flex items-center gap-3 text-sm">
                    <span>${speakersHTML}</span>
                </div>
            `;
            itemsContainer.appendChild(itemCard);
        });

        tabPanel.appendChild(itemsContainer);
        contentContainer.appendChild(tabPanel);

        if (index === 0) {
            tabButton.setAttribute('aria-selected', 'true');
            tabButton.classList.add('border-primary', 'text-primary');
        } else {
            tabButton.setAttribute('aria-selected', 'false');
            tabButton.classList.add('border-transparent', 'text-text-light/70', 'dark:text-text-dark/70', 'hover:border-primary/50', 'hover:text-primary');
            tabPanel.classList.add('hidden');
        }

        tabButton.addEventListener('click', () => {
            tabContainer.querySelectorAll('[role="tab"]').forEach((btn, i) => {
                btn.setAttribute('aria-selected', 'false');
                btn.classList.remove('border-primary', 'text-primary');
                btn.classList.add('border-transparent', 'text-text-light/70', 'dark:text-text-dark/70', 'hover:border-primary/50', 'hover:text-primary');
                document.getElementById(`panel-${i}`).classList.add('hidden');
            });
            
            tabButton.setAttribute('aria-selected', 'true');
            tabButton.classList.add('border-primary', 'text-primary');
            tabButton.classList.remove('border-transparent', 'text-text-light/70', 'dark:text-text-dark/70');
            document.getElementById(panelId).classList.remove('hidden');
        });
    });

    agendaContainer.appendChild(tabContainer);
    agendaContainer.appendChild(contentContainer);
}

/**
 * 啟用平滑滾動
 */
function enableSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}


// ===== 程式進入點 =====
document.addEventListener('DOMContentLoaded', async () => {
    // 1. 獲取網站資料
    try {
        const response = await fetch('data.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        siteData = await response.json();
        console.log("網站資料 data.json 載入成功！");
    } catch (error) {
        console.error("無法載入或解析 data.json:", error);
        document.body.innerHTML = '<h1 style="color:red; text-align:center; margin-top: 50px;">錯誤：無法載入網站資料 (data.json)</h1>';
        return;
    }

    // 2. 設定語言選擇器
    const langSelector = document.getElementById('language-selector');
    if (langSelector) {
        langSelector.value = currentLang; // 設定下拉選單的初始值
        langSelector.addEventListener('change', (e) => {
            currentLang = e.target.value;
            renderPage(currentLang); // 重新渲染頁面
        });
    }

    // 3. 初始渲染
    renderPage(currentLang);

    // 4. 啟用其他功能
    enableSmoothScroll();
});
