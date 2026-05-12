// VARIABLES GLOBALES
let salasGlobales = []; // Aquí guardaremos las salas que vienen del servidor (con o sin filtro de fecha)
let usuarioRolGlobal = '';

document.addEventListener("DOMContentLoaded", async () => {
    try {
        const response = await fetch('../../BackEnd/control_permisos.php');
        const data = await response.json();

        if (data.status === "error") {
            window.location.href = "../../FrontEnd/Login_&_Register/login.html"; 
            return;
        }

        // Guardamos datos iniciales
        salasGlobales = data.salas;
        usuarioRolGlobal = data.usuario.rol;

        configurarInterfaz(data.usuario);
        renderizarSalas(salasGlobales, usuarioRolGlobal);

        // --- LISTENERS DE FILTROS ---
        // Verificamos que los elementos existan antes de agregar el listener (Evita el error de 'null')
        const inputNombre = document.getElementById('filtroNombre');
        if(inputNombre) inputNombre.addEventListener('input', filtrarPorTexto);
        
        const filtrosAvanzados = ['filtroFecha', 'filtroHoraInicio', 'filtroHoraFin'];
        filtrosAvanzados.forEach(id => {
            const el = document.getElementById(id);
            if(el) el.addEventListener('change', filtrarPorDisponibilidad);
        });

    } catch (error) {
        console.error("Error al cargar:", error);
    }
});

function configurarInterfaz(usuario) {
    const navPerfil = document.getElementById("nav-perfil");
    if (navPerfil) {
        let htmlNav = `<span class="text-white me-3">Hola, ${usuario.nombre}</span>`;
        if (usuario.rol === 'admin') {
            htmlNav += `<button class="btn btn-warning btn-sm me-2" onclick="verPanelAdmin()">Panel Admin</button>`;
            const adminActions = document.getElementById("admin-actions");
            if(adminActions) adminActions.innerHTML = `<button class="btn btn-primary" onclick="mostrarModalCrear()">Crear Nueva Sala</button>`;
        } else {
            htmlNav += `<button class="btn btn-info btn-sm me-2 text-white" onclick="verPanelUsuario()">Mis Reservaciones</button>`;
        }
        htmlNav += `<a href="../../BackEnd/logout.php" class="btn btn-danger btn-sm">Salir</a>`;
        navPerfil.innerHTML = htmlNav;
    }
}

// FILTRO 1: Por Texto (Local sobre salasGlobales)
function filtrarPorTexto() {
    // Si por algún motivo salasGlobales no es un array, salimos sin error
    if (!Array.isArray(salasGlobales)) return;

    const busqueda = document.getElementById('filtroNombre').value.toLowerCase();
    
    const filtradas = salasGlobales.filter(sala => 
        (sala.nombre && sala.nombre.toLowerCase().includes(busqueda)) || 
        (sala.ubicacion && sala.ubicacion.toLowerCase().includes(busqueda))
    );
    
    renderizarSalas(filtradas, usuarioRolGlobal);
}

// FILTRO 2: Por Disponibilidad (Servidor)
async function filtrarPorDisponibilidad() {
    const fecha = document.getElementById('filtroFecha').value;
    const inicio = document.getElementById('filtroHoraInicio').value;
    const fin = document.getElementById('filtroHoraFin').value;

    if (fecha && inicio && fin) {
        try {
            const res = await fetch(`../../BackEnd/filtro_salas.php?fecha=${fecha}&inicio=${inicio}&fin=${fin}`);
            const salasLibres = await res.json();

            // Validación de seguridad: Si no es un array, lo convertimos en uno vacío
            salasGlobales = Array.isArray(salasLibres) ? salasLibres : [];
            
            // ¡ESTO ES LO IMPORTANTE!:
            // Después de traer datos del servidor, llamamos a filtrarPorTexto 
            // para que si hay algo escrito en el buscador, se aplique de inmediato.
            filtrarPorTexto(); 
            
        } catch (e) {
            console.error("Error filtrando:", e);
            salasGlobales = []; // Limpiamos para evitar que .filter explote
        }
    }
}

function renderizarSalas(salas, rol) {
    const contenedor = document.getElementById("contenedor-salas");
    if(!contenedor) return;
    
    contenedor.innerHTML = "";

    // Si 'salas' llega nulo o vacío, mostramos el aviso y salimos
    if (!salas || salas.length === 0) {
        contenedor.innerHTML = `<div class="col-12"><div class="alert alert-info">No hay salas disponibles para este criterio.</div></div>`;
        return;
    }

    salas.forEach(sala => {
        const div = document.createElement("div");
        div.className = "col-md-4 mb-4";
        div.innerHTML = `
            <div class="card shadow-sm h-100" style="background: rgba(255,255,255,0.05); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1);">
                <div class="card-body text-white">
                    <h5 class="text-info">${sala.nombre}</h5>
                    <p class="small opacity-75">${sala.ubicacion}</p>
                    <span class="badge bg-primary">Capacidad: ${sala.capacidad}</span>
                </div>
                <div class="card-footer bg-transparent border-0 pb-3">
                    <button class="btn btn-success w-100" onclick="abrirModalReserva(${sala.id}, '${sala.nombre}')">Reservar</button>
                    ${rol === 'admin' ? `
                        <div class="d-flex gap-2 mt-2">
                            <button class="btn btn-outline-light btn-sm w-50" onclick="prepararEdicion(${sala.id})">Editar</button>
                            <button class="btn btn-outline-danger btn-sm w-50" onclick="eliminarSala(${sala.id})">Eliminar</button>
                        </div>
                    ` : ''}
                </div>
            </div>`;
        contenedor.appendChild(div);
    });
}


function prepararEdicion(id) {
    // Buscamos la sala específica por su ID
    const sala = salasGlobales.find(s => s.id == id);
    
    if (sala) {
        // Llenamos el modal con los datos encontrados
        document.getElementById('editar_id_sala').value = sala.id;
        document.getElementById('editar_nombre').value = sala.nombre;
        document.getElementById('editar_ubicacion').value = sala.ubicacion;
        document.getElementById('editar_capacidad').value = sala.capacidad;
        
        // Mostramos el modal
        new bootstrap.Modal(document.getElementById('modalEditarSala')).show();
    }
}

function abrirModalReserva(id, nombre) {
    document.getElementById('id_sala_reserva').value = id;
    document.getElementById('nombreSalaReserva').innerText = nombre;
    const modal = new bootstrap.Modal(document.getElementById('modalReserva'));
    modal.show();
}

document.getElementById('formReserva').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const response = await fetch('../../BackEnd/crear_reserva.php', {
        method: 'POST',
        body: formData
    });
    const res = await response.json();
    alert(res.message);
    if(res.status === "success") location.reload();
});

async function eliminarSala(id) {
    if (!confirm("¿Seguro que quieres eliminar esta sala? Se borrarán sus reservas.")) return;
    
    const response = await fetch(`../../BackEnd/eliminar_sala.php?id=${id}`);
    const res = await response.json();
    alert(res.message);
    location.reload();
}

function mostrarModalCrear() {
    new bootstrap.Modal(document.getElementById('modalCrearSala')).show();
}

document.getElementById('formCrearSala').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const response = await fetch('../../BackEnd/crear_sala.php', { method: 'POST', body: formData });
    const res = await response.json();
    alert(res.message);
    if(res.status === "success") location.reload();
});

// --- FUNCIONES DE NAVEGACIÓN DE PANELES ---

// Función para llenar la tabla del Usuario (Fase 8)
async function cargarMisReservas() {
    try {
        const response = await fetch('../../BackEnd/obtener_mis_reservas.php');
        const reservas = await response.json();
        const tabla = document.getElementById('tabla-mis-reservas');
        
        tabla.innerHTML = reservas.map(res => `
            <tr>
                <td>${res.sala_nombre}</td>
                <td>${res.fecha}</td>
                <td>${res.hora_inicio} - ${res.hora_fin}</td>
                <td><button class="btn btn-danger btn-sm" onclick="cancelarReserva(${res.id})">Cancelar</button></td>
            </tr>
        `).join('');
    } catch (e) { console.error("Error al cargar mis reservas:", e); }
}

// Función para llenar la tabla del Admin (Fase 9)
async function cargarReservasGlobales() {
    try {
        const response = await fetch('../../BackEnd/obtener_reservas.php');
        const reservas = await response.json();
        const tabla = document.getElementById('tabla-global-reservas');
        
        tabla.innerHTML = reservas.map(res => `
            <tr>
                <td>${res.usuario_nombre}</td>
                <td>${res.sala_nombre}</td>
                <td>${res.fecha}</td>
                <td>${res.hora_inicio} - ${res.hora_fin}</td>
                <td><button class="btn btn-danger btn-sm" onclick="cancelarReserva(${res.id})">Cancelar</button></td>
            </tr>
        `).join('');
    } catch (e) { console.error("Error al cargar reservas globales:", e); }
}

// Esta función oculta todo para que no se amontone la información
function cerrarPaneles() {
    const pUsuario = document.getElementById('panel-usuario');
    const pAdmin = document.getElementById('panel-admin');
    const pSalas = document.getElementById('contenedor-salas'); // Ocultamos las salas para ver los paneles
    
    if(pUsuario) pUsuario.classList.add('d-none');
    if(pAdmin) pAdmin.classList.add('d-none');
}

// Lo que ve el alumno/usuario normal
function verPanelUsuario() {
    cerrarPaneles();
    const panel = document.getElementById('panel-usuario');
    if (panel) {
        panel.classList.remove('d-none');
        cargarMisReservas(); // Pide al PHP solo las reservas del que está logueado
    }
}

// Lo que ve el Admin (Fase 9)
function verPanelAdmin() {
    cerrarPaneles();
    const panel = document.getElementById('panel-admin');
    if (panel) {
        panel.classList.remove('d-none');
        cargarReservasGlobales(); // Pide al PHP las reservas de TODO el sistema
    }
}

// Función para volver a ver las salas (puedes llamarla desde un botón "Inicio")
function verSalas() {
    cerrarPaneles();
    // Simplemente recarga o muestra el contenedor de salas
    location.reload(); 
}

// --- ACTUALIZACIÓN DE CANCELAR ---
// Asegúrate de que tu PHP cancelar_reserva.php haga el DELETE de la base de datos
async function cancelarReserva(id) {
    if (!confirm("¿Seguro que quieres eliminar esta reserva?")) return;
    const response = await fetch(`../../BackEnd/cancelar_reserva.php?id=${id}`);
    const res = await response.json();
    
    if (res.status === "success") {
        alert("Reserva cancelada y horario liberado.");
        location.reload(); // Recarga para actualizar tablas y liberar la sala
    }
}

// Función para abrir el modal y cargar los datos actuales
function abrirModalEditar(sala) {
    document.getElementById('editar_id_sala').value = sala.id;
    document.getElementById('editar_nombre').value = sala.nombre;
    document.getElementById('editar_ubicacion').value = sala.ubicacion;
    document.getElementById('editar_capacidad').value = sala.capacidad;
    
    new bootstrap.Modal(document.getElementById('modalEditarSala')).show();
}

// Evento para enviar la edición al PHP
document.getElementById('formEditarSala').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    try {
        const response = await fetch('../../BackEnd/editar_sala.php', {
            method: 'POST',
            body: formData
        });
        const res = await response.json();
        alert(res.message);
        if(res.status === "success") location.reload();
    } catch (error) {
        console.error("Error al editar:", error);
    }
});

function resetearFiltros() {
    // 1. Limpiamos los valores de los inputs
    document.getElementById('filtroNombre').value = "";
    document.getElementById('filtroFecha').value = "";
    document.getElementById('filtroHoraInicio').value = "";
    document.getElementById('filtroHoraFin').value = "";

    // 2. Recargamos la página para traer los datos originales del servidor
    // O mejor aún, llamamos a una función que refresque los datos sin recargar:
    refrescarDatosIniciales();
}

async function refrescarDatosIniciales() {
    try {
        const response = await fetch('../../BackEnd/control_permisos.php');
        const data = await response.json();
        
        if (data.status !== "error") {
            salasGlobales = data.salas;
            renderizarSalas(salasGlobales, usuarioRolGlobal);
        }
    } catch (error) {
        console.error("Error al resetear:", error);
    }
}