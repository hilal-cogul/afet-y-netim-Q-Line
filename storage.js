// LocalStorage'dan benim görevlerimi getir
function getMyTasks() {
    const tasks = localStorage.getItem('myTasks');
    return tasks ? JSON.parse(tasks) : [];
}

// "Ben Üstleniyorum" butonuna basıldığında tetiklenir
function takeTask(taskId) {
    const taskToTake = allTasks.find(task => task.id == taskId);
    
    if (taskToTake) {
        const tasks = getMyTasks();
        const isTaskExists = tasks.some(t => t.id == taskToTake.id);
        
        if (!isTaskExists) {
            tasks.push(taskToTake);
            localStorage.setItem('myTasks', JSON.stringify(tasks));
            renderMyTasks(); 
            
            const card = document.querySelector(`.task-card[data-id="${taskId}"]`);
            if (card) {
                const btn = card.querySelector('.take-task-btn');
                btn.textContent = 'Üstlenildi';
                btn.disabled = true;
                btn.style.backgroundColor = '#6c757d'; 
            }
        }
    }
}

// Görevi İptal Etme (Silme) Fonksiyonu
function removeTask(taskId) {
    let tasks = getMyTasks();
    tasks = tasks.filter(t => t.id != taskId);
    localStorage.setItem('myTasks', JSON.stringify(tasks));
    renderMyTasks();
    
    const card = document.querySelector(`.task-card[data-id="${taskId}"]`);
    if (card) {
        const btn = card.querySelector('.take-task-btn');
        if (btn) {
            btn.textContent = 'Ben Üstleniyorum';
            btn.disabled = false;
            btn.style.backgroundColor = ''; 
        }
    }
}

// Üstlendiğim görevleri sağ panele çiz
function renderMyTasks() {
    const myTaskListContainer = document.getElementById('my-task-list');
    const myTasks = getMyTasks();
    
    myTaskListContainer.innerHTML = ''; 
    
    if (myTasks.length === 0) {
        myTaskListContainer.innerHTML = '<p>Henüz üstlendiğiniz bir görev bulunmamaktadır.</p>';
        return;
    }
    
    myTasks.forEach(task => {
        const acilBadge = task.acil ? '<span class="badge badge-danger">🚨 Acil</span>' : '';
        
        const myCardHTML = `
            <div class="task-card">
                <div style="display: flex; justify-content: space-between; align-items: start;">
                    <div class="card-badges">${acilBadge}</div>
                    <button class="remove-task-btn" onclick="removeTask('${task.id}')" data-tooltip="Görevi İptal Et">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M3 6h18"></path>
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
                <h4 style="margin-top: 5px;">${task.baslik}</h4>
                <div class="location">📍 ${task.konum}</div>
                <p><strong>Durum:</strong> Görev Üstlenildi ✅</p>
            </div>
        `;
        myTaskListContainer.innerHTML += myCardHTML;
    });
}