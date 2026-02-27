// Çevrimdışı (Offline) Modunu Yöneten Fonksiyon
function handleNetworkChange() {
    const offlineBanner = document.getElementById('offline-banner');
    
    if (!navigator.onLine) {
        // İnternet koptu: Kriz bandını göster
        offlineBanner.classList.remove('hidden');
        console.warn("Kriz Modu: İnternet bağlantısı kesildi. Local veriler kullanılıyor.");
    } else {
        // İnternet geri geldi: Bandı gizle ve verileri tekrar çek
        offlineBanner.classList.add('hidden');
        fetchTasks(); // Bağlantı geldiğinde güncel ilanları tekrar getir
    }
}

// Sayfa ilk yüklendiğinde çalışacak ana başlatıcı (Init) fonksiyonu
function initApp() {
    // 1. Üstlenilen görevleri LocalStorage'dan çek ve ekrana bas
    renderMyTasks();
    
    // 2. İnternet varsa API'den güncel ilanları çek
    if (navigator.onLine) {
        fetchTasks();
    } else {
        handleNetworkChange(); // Sayfa ilk açıldığında internet yoksa bandı göster
    }
    
    // 3. İnternet bağlantısının kopması ve gelmesi olaylarını dinle
    window.addEventListener('offline', handleNetworkChange);
    window.addEventListener('online', handleNetworkChange);
}

// DOM tamamen yüklendikten sonra uygulamayı başlat
// Gereksiz kodlar kaldırıldı
// initApp fonksiyonu zaten tüm başlangıç işlemlerini kapsıyor

// Sayfa yüklendiğinde initApp fonksiyonunu çalıştır
// Gereksiz tekrar eden kodlar kaldırıldı
// document.addEventListener('DOMContentLoaded', initApp);