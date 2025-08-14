console.log('Escritorio HTML');

const lblActual = document.querySelector('#lblActual');
const lblPendientes = document.querySelector('#lblPendientes');
const alerta = document.querySelector('#alerta');

let escritorioActual = '';
let ticketActual = null;

function obtenerParametrosURL() {
    const urlParams = new URLSearchParams(window.location.search);
    return {
        escritorio: urlParams.get('escritorio')
    };
}

function obtenerCola() {
    const cola = localStorage.getItem('colaTickets');
    return cola ? JSON.parse(cola) : [];
}

function guardarCola(cola) {
    localStorage.setItem('colaTickets', JSON.stringify(cola));
}

function obtenerTicketsAtendidos() {
    const atendidos = localStorage.getItem('ticketsAtendidos');
    return atendidos ? JSON.parse(atendidos) : [];
}

function guardarTicketsAtendidos(atendidos) {
    localStorage.setItem('ticketsAtendidos', JSON.stringify(atendidos));
}

function atenderTicket() {
    const cola = obtenerCola();
    
    if (cola.length === 0) {
        lblActual.innerText = 'No hay tickets en cola';
        lblActual.className = 'no-ticket';
        ticketActual = null;
        actualizarInterfaz();
        return;
    }
    
    ticketActual = cola.shift();
    ticketActual.escritorio = escritorioActual;
    ticketActual.fechaAtencion = new Date().toISOString();
    
    console.log('Atendiendo ticket:', ticketActual);
    
    guardarCola(cola);
    
    const atendidos = obtenerTicketsAtendidos();
    atendidos.push(ticketActual);
    guardarTicketsAtendidos(atendidos);
    
    console.log('Tickets atendidos guardados:', atendidos);
    
    lblActual.innerHTML = `
        <div class="ticket-numero">#${ticketActual.numero}</div>
        <div class="ticket-nombre">${ticketActual.nombre}</div>
    `;
    lblActual.className = '';
    
    actualizarInterfaz();
    
    console.log('Ticket atendido correctamente:', ticketActual);
}

function actualizarInterfaz() {
    const cola = obtenerCola();
    const pendientes = cola.length;
    
    lblPendientes.innerText = pendientes;
    
    const escritorioInfo = document.querySelector('#escritorioNumero');
    if (escritorioInfo) {
        escritorioInfo.innerText = `Escritorio ${escritorioActual}`;
    }
    
    const colaPreview = document.querySelector('#colaPreview');
    
    if (pendientes === 0) {
        alerta.style.display = 'block';
        alerta.innerText = 'Ya no hay más tickets en cola';
        alerta.className = 'alert alert-info mt-3';
        
        if (colaPreview) {
            colaPreview.innerHTML = '<div class="text-center" style="opacity: 0.7;"><em>Sin tickets en cola</em></div>';
        }
    } else {
        alerta.style.display = 'block';
        alerta.innerText = `Hay ${pendientes} ticket${pendientes > 1 ? 's' : ''} esperando`;
        alerta.className = 'alert alert-success mt-3';
        
        if (colaPreview) {
            let previewHTML = '';
            const proximosTickets = cola.slice(0, 5); 
            
            proximosTickets.forEach((ticket, index) => {
                const isNext = index === 0;
                previewHTML += `
                    <div class="cola-item ${isNext ? 'border-warning' : ''}" style="${isNext ? 'border-left-color: #f39c12 !important; background: rgba(243, 156, 18, 0.1);' : ''}">
                        <div style="font-weight: bold; color: ${isNext ? '#f39c12' : '#3498db'};">
                            #${ticket.numero} ${isNext ? '(Próximo)' : ''}
                        </div>
                        <div style="font-size: 0.9rem; opacity: 0.9;">
                            ${ticket.nombre}
                        </div>
                        <div style="font-size: 0.8rem; opacity: 0.7;">
                            ${new Date(ticket.fecha).toLocaleTimeString('es-ES')}
                        </div>
                    </div>
                `;
            });
            
            if (cola.length > 5) {
                previewHTML += `
                    <div class="text-center mt-2" style="opacity: 0.6; font-size: 0.9rem;">
                        ... y ${cola.length - 5} más
                    </div>
                `;
            }
            
            colaPreview.innerHTML = previewHTML;
        }
    }
}

function mostrarEstadisticas() {
    const cola = obtenerCola();
    const atendidos = obtenerTicketsAtendidos();
    const ultimoTicket = obtenerUltimoTicket();
    
    const tiempoPromedio = calcularTiempoPromedioAtencion();
    
    const mensaje = `
📊 ESTADÍSTICAS DEL SISTEMA

🎫 Tickets generados: ${ultimoTicket}
⏳ En cola: ${cola.length}
✅ Atendidos: ${atendidos.length}
💼 Por escritorio ${escritorioActual}: ${atendidos.filter(t => t.escritorio === escritorioActual).length}

⏱️ Tiempo promedio de atención: ${tiempoPromedio}

🕐 Última actualización: ${new Date().toLocaleString('es-ES')}
    `;
    
    alert(mensaje);
}

function calcularTiempoPromedioAtencion() {
    const atendidos = obtenerTicketsAtendidos();
    
    if (atendidos.length < 2) return 'N/A';
    
    let totalTiempo = 0;
    let contador = 0;
    
    for (let i = 1; i < atendidos.length; i++) {
        const actual = new Date(atendidos[i].fechaAtencion);
        const anterior = new Date(atendidos[i-1].fechaAtencion);
        
        if (atendidos[i].escritorio === escritorioActual && atendidos[i-1].escritorio === escritorioActual) {
            totalTiempo += (actual - anterior);
            contador++;
        }
    }
    
    if (contador === 0) return 'N/A';
    
    const promedioMs = totalTiempo / contador;
    const minutos = Math.floor(promedioMs / 60000);
    const segundos = Math.floor((promedioMs % 60000) / 1000);
    
    return `${minutos}m ${segundos}s`;
}

function iniciarActualizacionAutomatica() {
    setInterval(() => {
        actualizarInterfaz();
    }, 2000);
}

function inicializarEscritorio() {
    const params = obtenerParametrosURL();
    
    if (!params.escritorio) {
        alert('Debe especificar un número de escritorio');
        window.location.href = 'index.html';
        return;
    }
    
    escritorioActual = params.escritorio;
    document.title = `Escritorio ${escritorioActual} - Programa de Colas`;
    
    actualizarInterfaz();
    
    if (!ticketActual) {
        lblActual.innerText = 'Presione el botón para atender el primer ticket';
    }
    
    iniciarActualizacionAutomatica();
    
    console.log(`Escritorio ${escritorioActual} inicializado`);
}

document.addEventListener('DOMContentLoaded', () => {
    inicializarEscritorio();
});