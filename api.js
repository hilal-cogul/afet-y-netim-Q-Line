let allTasks = [];

const categoryMap = {
    "all": "🌐 Tümü",
    "gida": "🍲 Gıda", "barinma": "⛺ Barınma", "saglik": "⚕️ Sağlık",
    "hayvanlar": "🐾 Hayvanlar", "egitim": "📚 Eğitim", "esya": "📦 Eşya",
    "psikoloji": "🧠 Psikoloji", "lojistik": "🚚 Lojistik", "cocuk": "🧸 Çocuk", "is": "💼 İş / İstihdam"
};

// Görevleri JSON dosyasından çeken fonksiyon
async function fetchTasks() {
    const ilanlarUrl = 'ilanlar.json';

    try {
        // JSON dosyasını çek ve görevleri listeye ekle
        const response = await fetch(ilanlarUrl);
        if (!response.ok) throw new Error('Veriler çekilirken hata oluştu.');

        const apiData = await response.json();
        const userAddedTasks = JSON.parse(localStorage.getItem('userAddedTasks')) || [];
        
        // Ham listeyi birleştir
        let combinedTasks = [...userAddedTasks, ...apiData];
        
        // OTOMATİK SÜRE KONTROLÜ VE SİLİNENLERİ FİLTRELEME
        const todayMs = new Date().getTime();
        const deletedIds = JSON.parse(localStorage.getItem('deletedTaskIds')) || [];

        allTasks = combinedTasks.filter(task => {
            // Kullanıcı silmişse listeden çıkar
            if (deletedIds.includes(task.id.toString())) return false;

            // Süre (Son Kullanma Tarihi) Kontrolü
            if (task.expiryDate) {
                if (todayMs > task.expiryDate) return false;
            } else {
                const taskDateMs = new Date(task.tarih).getTime();
                const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
                if (todayMs > (taskDateMs + sevenDaysMs)) return false; 
            }
            return true;
        });

        localStorage.setItem('offlineTasksBackup', JSON.stringify(allTasks));
        initUI();

    } catch (error) {
        console.error("Görevler alınırken bir hata oluştu:", error);
    }
}

// Kullanıcı arayüzünü başlatan fonksiyon
function initUI() {
    extractAndRenderCategories(allTasks); // Kategorileri oluştur ve göster
    renderTasks(allTasks); // Görevleri listele
    setupSearch(); // Arama çubuğunu etkinleştir
}

// Görevleri ekrana çizen fonksiyon
function renderTasks(tasksToRender) {
    const taskListContainer = document.getElementById('task-list');
    taskListContainer.innerHTML = ''; 

    if (tasksToRender.length === 0) {
        taskListContainer.innerHTML = '<p>Gösterilecek görev bulunamadı.</p>';
        return;
    }

    const myTasks = getMyTasks(); // Kullanıcının üstlendiği görevleri al

    tasksToRender.forEach(task => {
        // Her bir görev için kart oluştur ve ekle
        const isTaken = myTasks.some(t => t.id == task.id);
        const btnText = isTaken ? 'Üstlenildi' : 'Ben Üstleniyorum';
        const disabledAttr = isTaken ? 'disabled' : '';
        
        const rawDesc = task.detay || 'Detay girilmemiştir.';
        const shortDesc = rawDesc.length > 60 ? rawDesc.substring(0, 60) + '...' : rawDesc;

        const acilBadge = task.acil ? '<span class="badge badge-danger">🚨 Acil</span>' : '';
        const tipBadge = task.tip === 'ihtiyac' ? '<span class="badge badge-warning">İhtiyaç</span>' : '<span class="badge badge-success">Destek</span>';

        const cardHTML = `
            <div class="task-card" data-id="${task.id}">
                <div class="card-header-top">
                    <div class="card-badges">${tipBadge} ${acilBadge}</div>
                    <div class="admin-actions">
                        <button class="admin-btn delete" onclick="deleteTask('${task.id}')" title="İlanı Sil">🗑️</button>
                    </div>
                </div>

                <h4>${task.baslik}</h4>
                <div class="location">📍 ${task.konum} <br><small style="color:#6c757d;">🗓️ ${task.tarih}</small></div>
                <p>${shortDesc}</p>
                <div class="card-actions">
                    <button class="info-btn" onclick="openModal('${task.id}')" title="Bilgi Al">ℹ️</button>
                    <button class="whatsapp-btn" onclick="shareTask('${task.id}')" title="WhatsApp'ta Paylaş">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z"/>
                        </svg>
                    </button>
                    <button class="take-task-btn" ${disabledAttr} onclick="takeTask('${task.id}')">${btnText}</button>
                </div>
            </div>
        `;
        taskListContainer.innerHTML += cardHTML;
    });
}

// Görevi silen fonksiyon
function deleteTask(taskId) {
    if(confirm("Bu ilanı tamamen silmek istediğinize emin misiniz?")) {
        // Görevi silme işlemi
        let deletedIds = JSON.parse(localStorage.getItem('deletedTaskIds')) || [];
        deletedIds.push(taskId.toString());
        localStorage.setItem('deletedTaskIds', JSON.stringify(deletedIds));
        
        allTasks = allTasks.filter(t => t.id.toString() !== taskId.toString());
        applyFilters();
    }
}

// Kategorileri çıkaran ve ekrana çizen fonksiyon
function extractAndRenderCategories(tasks) {
    const categoryContainer = document.getElementById('category-filters');
    categoryContainer.innerHTML = `<button class="filter-btn active" data-category="all">${categoryMap["all"]}</button>`;
    
    const uniqueCategories = [...new Set(tasks.map(task => task.kategori))];

    uniqueCategories.forEach(category => {
        // Her bir kategori için buton oluştur
        if (category) { 
            const displayCategory = categoryMap[category] || (category.charAt(0).toUpperCase() + category.slice(1));
            categoryContainer.innerHTML += `<button class="filter-btn" data-category="${category}">${displayCategory}</button>`;
        }
    });

    document.querySelectorAll('.filter-btn').forEach(button => {
        // Filtre butonlarına tıklama olayları ekle
        button.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
            applyFilters(); 
        });
    });
}

// Arama çubuğunu başlatan fonksiyon
function setupSearch() {
    const searchInput = document.getElementById('search-input');
    searchInput.addEventListener('input', () => {
        // Arama terimine göre filtreleme yap
        applyFilters();
    });
}

// Filtreleri uygulayan fonksiyon
function applyFilters() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    const activeCategoryBtn = document.querySelector('.filter-btn.active');
    const activeCategory = activeCategoryBtn ? activeCategoryBtn.getAttribute('data-category') : 'all';

    const filteredTasks = allTasks.filter(task => {
        // Görevleri arama terimi ve kategoriye göre filtrele
        const titleMatch = task.baslik.toLowerCase().includes(searchTerm);
        const descMatch = (task.detay || '').toLowerCase().includes(searchTerm);
        const locMatch = task.konum.toLowerCase().includes(searchTerm);
        const categoryMatch = activeCategory === 'all' || task.kategori === activeCategory;
        
        return (titleMatch || descMatch || locMatch) && categoryMatch;
    });

    renderTasks(filteredTasks);
}

// Görev detaylarını gösteren modalı açan fonksiyon
function openModal(taskId) {
    const task = allTasks.find(t => t.id == taskId);
    if(task) {
        // Modal içeriğini doldur ve göster
        document.getElementById('modal-title').textContent = task.baslik;
        document.getElementById('modal-location').textContent = `📍 ${task.konum} (${task.tarih})`;
        document.getElementById('modal-description').textContent = task.detay; 
        document.getElementById('task-modal').classList.remove('hidden');
    }
}

function closeModal() { document.getElementById('task-modal').classList.add('hidden'); }
function openAddModal() { document.getElementById('add-task-modal').classList.remove('hidden'); }
function closeAddModal() { document.getElementById('add-task-modal').classList.add('hidden'); }

document.addEventListener('DOMContentLoaded', () => {
    // Sayfa yüklendiğinde yapılacak işlemler
    const addForm = document.getElementById('add-task-form');
    
    if(addForm) {
        addForm.addEventListener('submit', function(e) {
            e.preventDefault(); 
            
            const today = new Date().toISOString().split('T')[0];
            const expiryDays = parseInt(document.getElementById('new-expiry').value);
            const expiryDateMs = new Date().getTime() + (expiryDays * 24 * 60 * 60 * 1000);
            
            const newTask = {
                id: "user-" + Date.now(),
                baslik: document.getElementById('new-title').value,
                tip: document.getElementById('new-tip').value,
                kategori: document.getElementById('new-category').value,
                konum: document.getElementById('new-location').value,
                detay: document.getElementById('new-desc').value,
                acil: document.getElementById('new-acil').checked,
                tarih: today,
                expiryDate: expiryDateMs 
            };
            
            allTasks.unshift(newTask); 
            
            const userTasks = JSON.parse(localStorage.getItem('userAddedTasks')) || [];
            userTasks.unshift(newTask);
            localStorage.setItem('userAddedTasks', JSON.stringify(userTasks));
            
            applyFilters();
            addForm.reset();
            closeAddModal();
        });
    }
});

window.onclick = function(event) {
    // Pencere tıklama olaylarını dinle
    if (event.target === document.getElementById('task-modal')) closeModal();
    if (event.target === document.getElementById('add-task-modal')) closeAddModal();
}

// Şebeke durumunu kontrol eden Kriz Modu yöneticisi
function handleNetworkChange() {
    // İnternet bağlantısı değiştiğinde yapılacak işlemler
    const offlineBanner = document.getElementById('offline-banner');
    
    if (!navigator.onLine) {
        offlineBanner.classList.remove('hidden');
        console.warn("Kriz Modu Devrede: İnternet bağlantısı kesildi.");
    } else {
        offlineBanner.classList.add('hidden');
        console.log("Bağlantı sağlandı. Veriler güncelleniyor...");
        fetchTasks(); 
    }
}

// Karanlık Mod (Dark Mode) Başlatıcı
function initTheme() {
    // Tema değişikliğini başlat
    const themeBtn = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('appTheme') || 'light';

    // Eğer kullanıcı daha önce karanlık modu seçtiyse, sayfa açılır açılmaz uygula
    if (currentTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeBtn.textContent = '☀️'; // İkonu güneşe çevir
    }

    // Butona tıklandığında temayı değiştir
    themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        
        let theme = 'light';
        if (document.body.classList.contains('dark-mode')) {
            theme = 'dark';
            themeBtn.textContent = '☀️';
        } else {
            themeBtn.textContent = '🌙';
        }
        
        // Tercihi hafızaya kaydet (F5 atılsa bile unutmasın)
        localStorage.setItem('appTheme', theme);
    });
}

// Sayfa ilk yüklendiğinde sistemi başlatan ana fonksiyon
function initApp() {
    // Uygulamayı başlat
    initTheme(); // 1. Temayı yükle
    
    if (typeof renderMyTasks === 'function') {
        renderMyTasks(); // 2. Sağ paneli çiz
    }
    
    // 3. Verileri çek ve interneti dinle
    if (navigator.onLine) {
        fetchTasks();
    } else {
        handleNetworkChange(); 
        fetchTasks(); 
    }
    
    window.addEventListener('offline', handleNetworkChange);
    window.addEventListener('online', handleNetworkChange);
}

document.addEventListener('DOMContentLoaded', initApp);

// =========================================
// WHATSAPP PAYLAŞIM FONKSİYONU
// =========================================
function shareTask(taskId) {
    // Görevi paylaşma işlemi
    const task = allTasks.find(t => t.id == taskId);
    if (!task) return;

    // Acil durumuna göre başlık belirle
    const acilDurum = task.acil ? "🚨 *ACİL İHTİYAÇ*" : "📢 *Yardım / Destek İlanı*";
    
    // WhatsApp'a gönderilecek mesaj taslağı
    const mesaj = `${acilDurum}\n\n📌 *Başlık:* ${task.baslik}\n📍 *Konum:* ${task.konum}\n📝 *Detay:* ${task.detay}\n\n🔗 _Afet Koordinasyon Merkezi Platformu_ üzerinden paylaşıldı. Lütfen destek olabilecek kişilere iletin.`;
    
    // Mesajı URL formatına çevir ve WhatsApp API'sini aç
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(mesaj)}`;
    window.open(whatsappUrl, '_blank');
}