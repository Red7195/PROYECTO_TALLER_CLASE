document.addEventListener("DOMContentLoaded", () => {
    const forms = document.querySelectorAll("form");

    forms.forEach(form => {
        form.addEventListener("submit", async (e) => {
            e.preventDefault(); // Evita que la página se recargue
            
            const formData = new FormData(form);
            const alertContainer = document.getElementById("alert-container");
            const actionUrl = form.getAttribute("action");

            try {
              const response = await fetch(actionUrl, {
              method: "POST",
              body: formData
            });
                  // Capturamos el texto primero para asegurarnos de que sea JSON
                const text = await response.text();
                try {
                 const result = JSON.parse(text);
                     if (result.status === "success") {
                      alertContainer.innerHTML = `<div class="alert alert-success mt-3">${result.message}</div>`;
                      if (actionUrl.includes("login.php")) {
                         setTimeout(() => window.location.href = "../../FrontEnd/indexReservas/index.html", 1500);
                        }
                         if (actionUrl.includes("register.php")) {
                         setTimeout(() => window.location.href = "../../FrontEnd/Login_&_Register/login.html", 1500);
                        }
                    } else {
                       alertContainer.innerHTML = `<div class="alert alert-danger mt-3">${result.message}</div>`;
                    }
                } catch (e) {
                    console.error("Error de formato JSON. Respuesta del servidor:", text);
                    alertContainer.innerHTML = `<div class="alert alert-warning mt-3">Respuesta inesperada del servidor.</div>`;
                }
            } catch (error) {
                alertContainer.innerHTML = `
                <div class="alert alert-warning mt-3">Error de conexión con el servidor.</div>
                `;
            }
        });
    });
    // --- LÓGICA DE SEGURIDAD (Bloqueo de copiar/pegar) ---
    document.querySelectorAll('input[type="password"]').forEach(input => {
        input.addEventListener('contextmenu', e => e.preventDefault());
        input.addEventListener('cut', e => e.preventDefault());
        input.addEventListener('copy', e => e.preventDefault());
        input.addEventListener('paste', e => e.preventDefault());
    });

    // --- LÓGICA DEL OJITO (Selección dinámica) ---
    // Usamos querySelectorAll por si hay varios campos en el registro
    const toggleButtons = document.querySelectorAll('#togglePassword');
    
    toggleButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            // Buscamos el input que está justo al lado (en el mismo wrapper)
            const passwordInput = this.parentElement.querySelector('input');
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.textContent = type === 'password' ? '👁️' : '👁️⃠';
        });
    });
});

