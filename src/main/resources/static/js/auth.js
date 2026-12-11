
// ==========================================
// LOGITRACK - SISTEMA DE AUTENTICACIÓN
// ==========================================

const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginButton = document.getElementById("loginButton");
const message = document.getElementById("message");

// ==========================================
// MOSTRAR Y OCULTAR CONTRASEÑA
// ==========================================

togglePassword.addEventListener("click", () => {

    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";

    togglePassword.textContent = isPassword
        ? "Ocultar"
        : "Mostrar";

    togglePassword.setAttribute(
        "aria-label",
        isPassword ? "Ocultar contraseña" : "Mostrar contraseña"
    );

});

// ==========================================
// INICIAR SESIÓN
// ==========================================

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (!username || !password) {

        showMessage(
            "Completa todos los campos.",
            "error"
        );

        return;
    }

    loginButton.disabled = true;
    loginButton.textContent = "Verificando acceso...";

    message.textContent = "";
    message.className = "message";

    try {

        const response = await fetch("/auth/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                username,
                password
            })

        });

        const data = await response.json().catch(() => ({}));

        // VALIDAR RESPUESTA

        if (!response.ok) {

            throw new Error(

                data.mensaje ||
                "No se pudo iniciar sesión. Verifica tus credenciales."

            );

        }

        if (!data.token || !data.usuario) {

            throw new Error(
                "No se recibió una sesión válida."
            );

        }

        // GUARDAR TOKEN JWT

        sessionStorage.setItem(
            "logitrack.token",
            data.token
        );

        // GUARDAR INFORMACIÓN DEL USUARIO

        sessionStorage.setItem(
            "logitrack.usuario",
            JSON.stringify(data.usuario)
        );

        // LIMPIAR CONTRASEÑA

        passwordInput.value = "";

        // MENSAJE DE ACCESO AUTORIZADO

        showMessage(
            "Acceso autorizado correctamente.",
            "success"
        );

        loginButton.textContent = "Acceso autorizado ✓";

        // REDIRECCIÓN AL DASHBOARD
        // La activaremos cuando el dashboard esté listo.

        window.location.replace("/dashboard.html");

    } catch (error) {

        showMessage(

            error instanceof TypeError
                ? "No se pudo conectar con el servidor."
                : error.message,

            "error"

        );

        loginButton.textContent = "Iniciar sesión →";

    } finally {

        loginButton.disabled = false;

    }

});

// ==========================================
// MOSTRAR MENSAJES
// ==========================================

function showMessage(text, type) {

    message.textContent = text;

    message.className = `message ${type}`;

}
