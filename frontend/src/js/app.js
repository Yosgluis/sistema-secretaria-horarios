const URL_BASE_API = "http://localhost:8000";

// Error para respuestas HTTP no exitosas del backend
class ErrorAPI extends Error {
    constructor(estado, mensaje, data = null) {
        super(mensaje);
        this.name = "ErrorAPI";
        this.estado = estado;
        this.data = data;
    }
}