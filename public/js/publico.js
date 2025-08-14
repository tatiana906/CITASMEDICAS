console.log('Público HTML');

const lblTicket1 = document.querySelector('#lblTicket1');
const lblNombre1 = document.querySelector('#lblNombre1');
const lblEscritorio1 = document.querySelector('#lblEscritorio1');

const lblTicket2 = document.querySelector('#lblTicket2');
const lblNombre2 = document.querySelector('#lblNombre2');
const lblEscritorio2 = document.querySelector('#lblEscritorio2');

const totalEnCola = document.querySelector('#totalEnCola');
const currentTime = document.querySelector('#currentTime');

function obtenerTicketsAtendidos() {
    const atendidos = localStorage.getItem('ticketsAtendidos');
    return atendidos ? JSON.parse(atendidos) : [];
}

function obtenerCola() {
    const cola = localStorage.getItem('colaTickets');
    return cola ? JSON.parse(cola) : [];
}

function actualizarReloj() {
    const ahora = new Date();
    const tiempo = ahora.toLocaleString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    currentTime.textContent = tiempo;
}

function actualizarPantallaPublica() {
    const ticketsAtendidos = obtenerTicketsAtendidos();
    const cola = obtenerCola();

    console.log('Tickets atendidos:', ticketsAtendidos);
    console.log('Cola actual:', cola);
    
    totalEnCola.textContent = `${cola.length} ticket${cola.length !== 1 ? 's' : ''} en cola`;

    const ultimoAtendido = ticketsAtendidos
        .filter(ticket => ticket.fechaAtencion && ticket.escritorio && ticket.nombre)
        .sort((a, b) => new Date(b.fechaAtencion) - new Date(a.fechaAtencion))[0];

    if (ultimoAtendido) {
        lblTicket1.textContent = `#${ultimoAtendido.numero}`;
        lblNombre1.textContent = ultimoAtendido.nombre;
        lblEscritorio1.textContent = `Escritorio ${ultimoAtendido.escritorio}`;
        
        console.log('Mostrando ticket actual:', ultimoAtendido);
    } else {
        lblTicket1.textContent = '---';
        lblNombre1.textContent = 'Esperando primer ticket';
        lblEscritorio1.textContent = '---';
    }
    
    const proximosTickets = cola.slice(0, 3);
    const elementosProximos = [
        { numero: lblTicket2, nombre: lblNombre2, escritorio: lblEscritorio2 },
        { numero: lblTicket3, nombre: lblNombre3, escritorio: lblEscritorio3 },
        { numero: lblTicket4, nombre: lblNombre4, escritorio: lblEscritorio4 }
    ];
    
    elementosProximos.forEach((elemento, index) => {
        if (proximosTickets[index]) {
            const ticket = proximosTickets[index];
            elemento.numero.textContent = `#${ticket.numero}`;
            elemento.nombre.textContent = ticket.nombre || 'Sin nombre';
            elemento.escritorio.textContent = 'En espera';
            
            if (index === 0 && cola.length > 0) {
                elemento.numero.parentElement.style.background = 'linear-gradient(135deg, rgba(76, 175, 80, 0.3), rgba(139, 195, 74, 0.3))';
                elemento.numero.parentElement.style.border = '2px solid rgba(76, 175, 80, 0.5)';
            } else {
                elemento.numero.parentElement.style.background = 'rgba(255, 255, 255, 0.1)';
                elemento.numero.parentElement.style.border = '2px solid rgba(255, 255, 255, 0.2)';
            }
        } else {
            elemento.numero.textContent = '---';
            elemento.nombre.textContent = '---';
            elemento.escritorio.textContent = '---';
            elemento.numero.parentElement.style.background = 'rgba(255, 255, 255, 0.05)';
            elemento.numero.parentElement.style.border = '2px solid rgba(255, 255, 255, 0.1)';
        }
    });
}

function reproducirNotificacion() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
        console.log('Audio no disponible:', error);
    }
}

let ultimoTicketAtendidoId = null;

function detectarNuevoTicketAtendido() {
    const ticketsAtendidos = obtenerTicketsAtendidos();
    if (ticketsAtendidos.length > 0) {
        const ultimoAtendido = ticketsAtendidos[ticketsAtendidos.length - 1];
        const ticketId = `${ultimoAtendido.numero}-${ultimoAtendido.fechaAtencion}`;
        
        if (ultimoTicketAtendidoId && ultimoTicketAtendidoId !== ticketId) {
            reproducirNotificacion();
            
            const ticketActual = document.querySelector('.ticket-actual');
            ticketActual.style.animation = 'none';
            setTimeout(() => {
                ticketActual.style.animation = 'pulse 2s infinite';
            }, 100);
        }
        
        ultimoTicketAtendidoId = ticketId;
    }
}

function inicializarPantallaPublica() {
    actualizarPantallaPublica();
    actualizarReloj();
    
    setInterval(() => {
        actualizarPantallaPublica();
        detectarNuevoTicketAtendido();
    }, 1000);
    
    setInterval(actualizarReloj, 1000);
    
    console.log('Pantalla pública inicializada');
}

function limpiarDatos() {
    localStorage.removeItem('ultimoTicket');
    localStorage.removeItem('colaTickets');
    localStorage.removeItem('ticketsAtendidos');
    console.log('Datos limpiados');
    actualizarPantallaPublica();
}

document.addEventListener('keydown', (event) => {
    if (event.ctrlKey && event.shiftKey && event.key === 'L') {
        if (confirm('¿Está seguro de que desea limpiar todos los datos del sistema?')) {
            limpiarDatos();
        }
    }
    
    if (event.ctrlKey && event.shiftKey && event.key === 'D') {
        const cola = obtenerCola();
        const atendidos = obtenerTicketsAtendidos();
        console.log('=== DEBUG DATOS ===');
        console.log('Cola actual:', cola);
        console.log('Tickets atendidos:', atendidos);
        console.log('LocalStorage cola:', localStorage.getItem('colaTickets'));
        console.log('LocalStorage atendidos:', localStorage.getItem('ticketsAtendidos'));
        
        alert(`DEBUG INFO:
Cola: ${cola.length} tickets
Atendidos: ${atendidos.length} tickets
Ver consola para detalles completos`);
    }
});

document.addEventListener('dblclick', () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.log('No se pudo entrar en pantalla completa:', err);
        });
    }
});

document.addEventListener('DOMContentLoaded', () => {
    inicializarPantallaPublica();
});