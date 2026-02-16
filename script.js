const STORAGE_KEY = 'familia_tasks_data';
const USER_KEY = 'familia_current_user';

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    // 1. Verificar usuario
    const user = checkUserSession();
    
    // 2. Si hay botones de tarea, cargar su estado
    if (document.querySelector('.task-item')) {
        loadTasks();
    }

    // 3. Si hay barra de progreso, actualizarla
    if (document.getElementById('dashboardBar')) {
        updateDashboardProgress();
    }
}

function checkUserSession() {
    const userJson = localStorage.getItem(USER_KEY);
    const selector = document.getElementById('userSelector');
    const dashboard = document.getElementById('appDashboard');
    
    // Elementos de la barra superior (presentes en ambas páginas)
    const nameDisplay = document.getElementById('currentUserName');
    const avatarDisplay = document.getElementById('currentUserAvatar');

    if (userJson) {
        const user = JSON.parse(userJson);
        
        // Actualizar UI del header si existe
        if (nameDisplay) nameDisplay.innerText = user.name;
        if (avatarDisplay) avatarDisplay.innerText = user.avatar;

        // Lógica específica del Index
        if (selector && dashboard) {
            selector.classList.add('hidden');
            dashboard.classList.remove('hidden');
        }
        return user;
    } else {
        // Si no hay usuario y estamos en Obligaciones, redirigir al Login
        if (!selector && window.location.pathname.includes('obligaciones.html')) {
            window.location.href = 'index.html';
        }
        
        // Si estamos en Index, mostrar selector
        if (selector && dashboard) {
            selector.classList.remove('hidden');
            dashboard.classList.add('hidden');
        }
        return null;
    }
}

function selectUser(name, avatar) {
    const user = { name, avatar };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    location.reload();
}

function logout() {
    localStorage.removeItem(USER_KEY);
    window.location.href = 'index.html';
}

/* --- TAREAS --- */

function toggleTask(button) {
    button.classList.toggle('completed');
    saveTasks();
}

function saveTasks() {
    const tasks = [];
    const buttons = document.querySelectorAll('.task-item'); // Clase actualizada
    
    buttons.forEach(btn => {
        tasks.push({
            id: btn.getAttribute('data-id'),
            completed: btn.classList.contains('completed')
        });
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return;

    const tasks = JSON.parse(data);
    tasks.forEach(task => {
        const btn = document.querySelector(`button[data-id="${task.id}"]`);
        if (btn && task.completed) {
            btn.classList.add('completed');
        }
    });
}

function updateDashboardProgress() {
    const data = localStorage.getItem(STORAGE_KEY);
    let percentage = 0;

    if (data) {
        const tasks = JSON.parse(data);
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    }

    const bar = document.getElementById('dashboardBar');
    const textPercent = document.getElementById('dashboardPercent');

    if (bar) {
        bar.style.width = `${percentage}%`;
        textPercent.innerText = `${percentage}%`;
    }
}

function resetWeek() {
    if(confirm("¿Seguro quieres reiniciar las tareas?")) {
        localStorage.removeItem(STORAGE_KEY);
        location.reload();
    }
}