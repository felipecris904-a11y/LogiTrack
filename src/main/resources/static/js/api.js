
// ==========================================
// LOGITRACK - API CLIENT
// ==========================================

const API_BASE_URL = "";

const TOKEN_KEY = "logitrack.token";
const USER_KEY = "logitrack.usuario";

// ==========================================
// GESTIÓN DE SESIÓN
// ==========================================

const Session = {

    getToken() {

        return sessionStorage.getItem(TOKEN_KEY);

    },

    getUser() {

        try {

            return JSON.parse(
                sessionStorage.getItem(USER_KEY)
            );

        } catch {

            return null;

        }

    },

    isAuthenticated() {

        return Boolean(
            this.getToken() && this.getUser()
        );

    },

    isAdmin() {

        return this.getUser()?.rol === "ADMIN";

    },

    clear() {

        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);

    },

    logout() {

        this.clear();

        window.location.replace("/index.html");

    },

    requireAuth() {

        if (!this.isAuthenticated()) {

            this.logout();

            return false;

        }

        return true;

    }

};

// ==========================================
// ERRORES PERSONALIZADOS
// ==========================================

class ApiError extends Error {

    constructor(message, status, data = null) {

        super(message);

        this.name = "ApiError";
        this.status = status;
        this.data = data;

    }

}

// ==========================================
// PETICIONES HTTP
// ==========================================

async function apiRequest(endpoint, options = {}) {

    const token = Session.getToken();

    const headers = new Headers(
        options.headers || {}
    );

    headers.set("Accept", "application/json");

    if (token) {

        headers.set(
            "Authorization",
            `Bearer ${token}`
        );

    }

    if (options.body != null) {

        headers.set(
            "Content-Type",
            "application/json"
        );

    }

    let response;

    try {

        response = await fetch(
            API_BASE_URL + endpoint,
            {
                ...options,
                headers
            }
        );

    } catch {

        throw new ApiError(
            "No se pudo conectar con el servidor.",
            0
        );

    }

    // SESIÓN EXPIRADA O TOKEN INVÁLIDO

    if (response.status === 401) {

        Session.logout();

        throw new ApiError(
            "Tu sesión ha expirado.",
            401
        );

    }

    // PERMISOS INSUFICIENTES

    if (response.status === 403) {

        throw new ApiError(
            "No tienes permisos para realizar esta operación.",
            403
        );

    }

    // RESPUESTAS SIN CONTENIDO

    if (response.status === 204) {

        return null;

    }

    // PROCESAR RESPUESTA

    const raw = await response.text();

    let data = null;

    if (raw) {

        try {

            data = JSON.parse(raw);

        } catch {

            data = raw;

        }

    }

    // CONTROL DE ERRORES

    if (!response.ok) {

        let errorMessage =
            "Ocurrió un error al procesar la solicitud.";

        if (typeof data?.mensaje === "string") {

            errorMessage = data.mensaje;

        } else if (typeof data?.message === "string") {

            errorMessage = data.message;

        }

        throw new ApiError(
            errorMessage,
            response.status,
            data
        );

    }

    return data;

}

// ==========================================
// MÉTODOS PRINCIPALES DE LA API
// ==========================================

const API = {

    // CONSULTAR INFORMACIÓN

    get(endpoint) {

        return apiRequest(endpoint, {

            method: "GET"

        });

    },

    // CREAR REGISTROS

    post(endpoint, body) {

        return apiRequest(endpoint, {

            method: "POST",

            body: JSON.stringify(body)

        });

    },

    // ACTUALIZAR REGISTROS

    put(endpoint, body) {

        return apiRequest(endpoint, {

            method: "PUT",

            body: JSON.stringify(body)

        });

    },

    // ELIMINAR REGISTROS

    delete(endpoint) {

        return apiRequest(endpoint, {

            method: "DELETE"

        });

    }

};

// ==========================================
// ENDPOINTS DE LOGITRACK
// ==========================================

const ENDPOINTS = Object.freeze({

    PRODUCTOS: "/productos",

    STOCK_BAJO: "/productos/stock-bajo",

    BODEGAS: "/bodegas",

    MOVIMIENTOS: "/movimientos",

    MOVIMIENTOS_FECHAS: "/movimientos/fechas",

    REPORTES: "/reportes/resumen",

    AUDITORIAS: "/auditorias"

});
