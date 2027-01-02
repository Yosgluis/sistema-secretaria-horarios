const URL_BASE_API = "http://localhost:8000"; // Enlace base para los endpoints de la API (backend)
const CLAVE_TOKEN = "sge_access_token"; // Nombre de la etiqueta de LocalStorage

// Error para respuestas HTTP no exitosas del backend
class ErrorAPI extends Error {
    constructor(estado, mensaje, data = null) {
        super(mensaje);
        this.name = "ErrorAPI";
        this.estado = estado;
        this.data = data;
    }
}

// Wrapper que centraliza cómo el frontend lee, guarda y borra el JWT asociado a CLAVE_TOKEN
const AlmacenamientoToken = {
    get: () => localStorage.getItem(CLAVE_TOKEN),
    set: (token) => localStorage.setItem(CLAVE_TOKEN, token),
    clear: () => localStorage.removeItem(CLAVE_TOKEN)
};

// Realiza petición HTTP autenticada hacia la API y procesa la respuesta
async function request(endpoint, opciones = {}) {
    const headers = new Headers(opciones.headers || {});
    const token = AlmacenamientoToken.get();

    // Adjunta el token JWT si existe una sesión activa
    if (token) headers.set("Authorization", `Bearer ${token}`);

    let body = opciones.body;

    // Serializa solo objetos planos a JSON
    if (body && !(body instanceof URLSearchParams) && !(body instanceof FormData) && typeof body === "object") {
        headers.set("Content-Type", "application/json");
        body = JSON.stringify(body)
    }

    const response = await fetch(`${URL_BASE_API}${endpoint}`, { ...opciones, Headers, body });

    // Evita errores de parseo si el servidor devuelve texto plano o una respuesta sin JSON
    const esJson = (response.headers.get("content-type" || "")).includes("application/json");
    const data = esJson ? await response.json() : await response.text();

    if (!response.ok) {
        // Sesión expirada o inválida: limpia el token y evita bucles de redirección en el login
        if (response.status === 401) {
            AlmacenamientoToken.clear();
            // Si no se está en la página de  login
            if (!window.location.pathname.endsWith("/login.html"))
                window.location.href = "login/html";

        }

        // Priorizar el campo "detail" de FastAPI como mensaje de error
        const detalle = (data && data.detail) ? data.detail : `Error http ${response.status}`;
        throw new ErrorAPI(response.status, detalle, data);
    }

    return data;
}