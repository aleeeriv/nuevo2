document.addEventListener('DOMContentLoaded', () => {

    // --- BASE DE DATOS LOCAL EN LOCALSTORAGE ---
    let reservas = JSON.parse(localStorage.getItem('reservas')) || [
        // Ejemplos por defecto situados en Lanzarote
        { nombre: 'Laura Betancort', email: 'laura.b@lanzarote.com', telefono: '622114455', fecha: '2026-07-10', sesion: 'Paisaje / Exterior' },
        { nombre: 'Marcos Santana', email: 'marcos.surf@gmail.com', telefono: '644889900', fecha: '2026-07-18', sesion: 'Fotografía de Surf / Deporte' }
    ];

    if (!localStorage.getItem('reservas')) {
        localStorage.setItem('reservas', JSON.stringify(reservas));
    }

    // --- ELEMENTOS DEL DOM ---
    const bookingForm = document.getElementById('bookingForm');
    const adminBtn = document.getElementById('adminBtn');
    const adminModal = document.getElementById('adminModal');
    const closeModal = document.getElementById('closeModal');
    
    const loginForm = document.getElementById('loginForm');
    const adminLoginView = document.getElementById('adminLoginView');
    const adminDashboardView = document.getElementById('adminDashboardView');
    const loginError = document.getElementById('loginError');
    const logoutBtn = document.getElementById('logoutBtn');
    const reservasBody = document.getElementById('reservasBody');

    // --- ENVIAR RESERVA DESDE LA WEB ---
    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const nuevaReserva = {
            nombre: document.getElementById('nombre').value,
            email: document.getElementById('email').value,
            telefono: document.getElementById('telefono').value,
            fecha: document.getElementById('fecha').value,
            sesion: document.getElementById('sesion').value
        };

        reservas.push(nuevaReserva);
        localStorage.setItem('reservas', JSON.stringify(reservas));

        alert('¡Reserva enviada con éxito! Nos pondremos en contacto contigo.');
        bookingForm.reset();
    });

    // --- CONTROL DEL MODAL ADMIN (Activa animación al abrir) ---
    adminBtn.addEventListener('click', (e) => {
        e.preventDefault();
        adminModal.style.display = 'flex';
    });

    closeModal.addEventListener('click', () => {
        adminModal.style.display = 'none';
        resetFormularios();
    });

    window.addEventListener('click', (e) => {
        if (e.target === adminModal) {
            adminModal.style.display = 'none';
            resetFormularios();
        }
    });

    function resetFormularios() {
        loginForm.reset();
        loginError.textContent = '';
    }

    // --- LOGIN VALIDACIÓN (user: aleriv | pass: N0SoyAle) ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const userIn = document.getElementById('username').value;
        const passIn = document.getElementById('password').value;

        if (userIn === 'aleriv' && passIn === 'N0SoyAle') {
            adminLoginView.classList.add('hidden');
            adminDashboardView.classList.remove('hidden');
            renderReservas();
        } else {
            loginError.textContent = 'Usuario o contraseña incorrectos.';
        }
    });

    // --- LOGOUT ---
    logoutBtn.addEventListener('click', () => {
        adminDashboardView.classList.add('hidden');
        adminLoginView.classList.remove('hidden');
        resetFormularios();
    });

    // --- RENDERIZAR TABLA CON ACCIONES DE RESPUESTA AUTOMÁTICA ---
    function renderReservas() {
        reservasBody.innerHTML = '';
        const listaReservas = JSON.parse(localStorage.getItem('reservas')) || [];

        if (listaReservas.length === 0) {
            reservasBody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No hay reservas registradas.</td></tr>`;
            return;
        }

        listaReservas.forEach((res, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${res.nombre}</strong></td>
                <td>${res.email}</td>
                <td>${res.telefono}</td>
                <td>${res.fecha}</td>
                <td><span style="background:#E6F0FA; padding:4px 8px; border-radius:4px; font-size:0.85rem; color:#0A3663; font-weight:500;">${res.sesion}</span></td>
                <td>
                    <div class="email-actions">
                        <button class="btn-email btn-confirmar" onclick="enviarRespuesta('${res.email}', '${res.nombre}', '${res.fecha}', 'confirmar')">
                            <i class="fa-solid fa-check"></i> Confirmar
                        </button>
                        <button class="btn-email btn-retraso" onclick="enviarRespuesta('${res.email}', '${res.nombre}', '${res.fecha}', 'retraso')">
                            <i class="fa-solid fa-clock"></i> Retraso
                        </button>
                        <button class="btn-email btn-cancelar" onclick="enviarRespuesta('${res.email}', '${res.nombre}', '${res.fecha}', 'cancelar')">
                            <i class="fa-solid fa-xmark"></i> Cancelar
                        </button>
                    </div>
                </td>
                <td><button class="btn-delete" data-index="${index}"><i class="fa-solid fa-trash"></i></button></td>
            `;
            reservasBody.appendChild(tr);
        });

        // Eventos de eliminación
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.currentTarget.getAttribute('data-index');
                eliminarReserva(index);
            });
        });
    }

    // --- ELIMINAR RESERVA ---
    function eliminarReserva(index) {
        if (confirm('¿Estás seguro de que deseas borrar esta reserva del sistema?')) {
            reservas.splice(index, 1);
            localStorage.setItem('reservas', JSON.stringify(reservas));
            renderReservas();
        }
    }

    // --- AUTOMATIZACIÓN DE EMAILS RESPUESTA (mailto:) ---
    window.enviarRespuesta = function(email, nombre, fecha, tipo) {
        let asunto = "";
        let cuerpo = "";

        const fechaFormateada = new Date(fecha).toLocaleDateString('es-ES', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

        if (tipo === 'confirmar') {
            asunto = `¡Reserva Confirmada! - Ale Riva Studio`;
            cuerpo = `Hola ${nombre},\n\n¡Buenas noticias! Tu reserva para la sesión fotográfica del día ${fechaFormateada} ha sido confirmada correctamente.\n\nYa tenemos preparado todo el equipo (nuestra Canon EOS R50 con los lentes listos) para capturar los mejores encuadres de Lanzarote.\n\nNos vemos pronto,\nAle Riva Studio`;
        } 
        else if (tipo === 'retraso') {
            asunto = `Actualización de hora: Tu sesión de fotos - Ale Riva Studio`;
            cuerpo = `Hola ${nombre},\n\nTe escribo para informarte de que debido a imprevistos logísticos (o condiciones de luz en las locaciones de la isla), sufriremos un pequeño retraso en la sesión programada el ${fechaFormateada}.\n\n¿Te vendría bien ajustar un poco el horario o desplazarla? Respóndeme directamente a este correo para ponernos de acuerdo.\n\nDisculpa las molestias,\nAle Riva Studio`;
        } 
        else if (tipo === 'cancelar') {
            asunto = `Cancelación de Reserva - Ale Riva Studio`;
            cuerpo = `Hola ${nombre},\n\nLamentamos informarte que hemos tenido que cancelar tu reserva fotográfica para el día ${fechaFormateada}.\n\nSi deseas agendar tu sesión en Lanzarote en otra fecha disponible, por favor escríbenos o vuelve a visitar nuestra web.\n\nUn saludo cordial,\nAle Riva Studio`;
        }

        // Abrir app de correo nativa
        window.location.href = `mailto:${email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
    }
});