console.log('Nuevo Ticket HTML');

const lblNuevoTicket = document.querySelector('#lblNuevoTicket');
const inputNombre = document.querySelector('#inputNombre');
const btnGenerar = document.querySelector('#btnGenerar');
const ticketInfo = document.querySelector('#ticketInfo');

let ultimoTicket = 0;

function obtenerUltimoTicket() {
    const ultimo = localStorage.getItem('ultimoTicket');
    return ultimo ? parseInt(ultimo) : 0;
}

function guardarUltimoTicket(numero) {
    localStorage.setItem('ultimoTicket', numero.toString());
}

function obtenerCola() {
    const cola = localStorage.getItem('colaTickets');
    return cola ? JSON.parse(cola) : [];
}

function guardarCola(cola) {
    localStorage.setItem('colaTickets', JSON.stringify(cola));
}

function validarNombre(nombre) {
    return nombre && nombre.trim().length >= 2;
}

function generarTicket() {
    const nombre = inputNombre.value.trim();
    
    if (!validarNombre(nombre)) {
        alert('Por favor, ingrese un nombre válido (mínimo 2 caracteres)');
        inputNombre.focus();
        return;
    }
    
    ultimoTicket = obtenerUltimoTicket() + 1;
    
    const nuevoTicket = {
        numero: ultimoTicket,
        nombre: nombre,
        escritorio: null,
        fecha: new Date().toISOString(),
        fechaAtencion: null
    };
    

    console.log('Generando nuevo ticket:', nuevoTicket);
    
    const cola = obtenerCola();
    cola.push(nuevoTicket);
    
    guardarUltimoTicket(ultimoTicket);
    guardarCola(cola);
    
    console.log('Cola después de agregar:', obtenerCola());
    console.log('Último ticket guardado:', localStorage.getItem('ultimoTicket'));
    
    mostrarTicketGenerado(nuevoTicket);
    
    console.log('Nuevo ticket generado exitosamente:', nuevoTicket);
}

function mostrarTicketGenerado(ticket) {
    lblNuevoTicket.style.display = 'none';
    inputNombre.style.display = 'none';
    btnGenerar.style.display = 'none';
    
    ticketInfo.innerHTML = `
        <div class="ticket-generado">
            <div class="ticket-numero">#${ticket.numero}</div>
            <div class="ticket-nombre">${ticket.nombre}</div>
            <div class="ticket-fecha">${new Date(ticket.fecha).toLocaleString('es-ES')}</div>
            <div class="ticket-instrucciones">
                <p><strong>¡Su ticket ha sido generado!</strong></p>
                <p>Por favor, espere a que llamen su número en la pantalla.</p>
            </div>
            <button class="btn btn-success btn-lg mt-3" onclick="generarOtroTicket()">
                🎫 Terminar
            </button>
        </div>
    `;
    ticketInfo.style.display = 'block';
}

function generarOtroTicket() {
    ticketInfo.style.display = 'none';
    lblNuevoTicket.style.display = 'block';
    inputNombre.style.display = 'block';
    btnGenerar.style.display = 'block';
    
    inputNombre.value = '';
    inputNombre.focus();
    lblNuevoTicket.innerText = 'Ingrese su nombre para generar un nuevo ticket';
}

function inicializarPagina() {
    ultimoTicket = obtenerUltimoTicket();
    lblNuevoTicket.innerText = 'Ingrese su nombre para generar su ticket';
    ticketInfo.style.display = 'none';
    
    inputNombre.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            generarTicket();
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    inicializarPagina();
});