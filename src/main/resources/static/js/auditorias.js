
// ==========================================
// LOGITRACK - CENTRO DE AUDITORÍA
// ==========================================

const Auditorias = {

    items: [],
    loading: false,

    // ======================================
    // INICIALIZAR MÓDULO
    // ======================================

    init() {

        if (!Session.isAdmin()) return;

        document.addEventListener(
            "logitrack:navigate",
            event => {

                if (event.detail.view === "auditorias") {

                    this.load();

                }

            }
        );

        document
            .getElementById("auditUserFilter")
            .addEventListener("input", () => {

                this.render();

            });

        document
            .getElementById("auditTypeFilter")
            .addEventListener("change", () => {

                this.render();

            });

        document
            .getElementById("auditsTableBody")
            .addEventListener("click", event => {

                const button = event.target.closest(
                    "[data-audit-id]"
                );

                if (!button) return;

                const audit = this.items.find(
                    item =>
                        String(item.id) === button.dataset.auditId
                );

                if (audit) {

                    this.showDetails(audit);

                }

            });

    },

    // ======================================
    // CONSULTAR AUDITORÍAS
    // ======================================

    async load() {

        if (!Session.isAdmin() || this.loading) return;

        this.loading = true;

        const tbody =
            document.getElementById("auditsTableBody");

        tbody.innerHTML = `
            <tr>
                <td colspan="6">
                    <div class="empty-state">
                        Cargando historial de auditoría...
                    </div>
                </td>
            </tr>
        `;

        try {

            const auditorias = await API.get(
                ENDPOINTS.AUDITORIAS
            );

            if (!Array.isArray(auditorias)) {

                throw new Error(
                    "Respuesta del servidor no válida."
                );

            }

            this.items = auditorias;

            this.render();

        } catch (error) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="6">
                        <div class="empty-state">

                            <i data-lucide="triangle-alert"></i>

                            <p>No se pudieron cargar las auditorías.</p>

                        </div>
                    </td>
                </tr>
            `;

            UI.toast(error.message, "error");

            UI.refreshIcons();

        } finally {

            this.loading = false;

        }

    },

    // ======================================
    // BUSCADOR Y FILTROS
    // ======================================

    getFilteredAudits() {

        const search = document
            .getElementById("auditUserFilter")
            .value
            .trim()
            .toLowerCase();

        const tipo = document
            .getElementById("auditTypeFilter")
            .value;

        return this.items.filter(audit => {

            const usuario = String(
                audit.usuario || ""
            ).toLowerCase();

            const matchesUser =
                usuario.includes(search);

            const matchesType =
                !tipo || audit.tipoOperacion === tipo;

            return matchesUser && matchesType;

        }).sort(
            (a, b) =>
                new Date(b.fecha) - new Date(a.fecha)
        );

    },

    // ======================================
    // COLORES POR OPERACIÓN
    // ======================================

    getBadgeClass(tipo) {

        const classes = {

            INSERT: "badge-insert",

            UPDATE: "badge-update",

            DELETE: "badge-delete"

        };

        return classes[tipo] || "badge-info";

    },

    // ======================================
    // NOMBRE DE LA OPERACIÓN
    // ======================================

    getOperationName(tipo) {

        const names = {

            INSERT: "Creación",

            UPDATE: "Actualización",

            DELETE: "Eliminación"

        };

        return names[tipo] || tipo || "Desconocida";

    },

    // ======================================
    // MOSTRAR TABLA DE AUDITORÍAS
    // ======================================

    render() {

        const tbody =
            document.getElementById("auditsTableBody");

        const auditorias = this.getFilteredAudits();

        if (auditorias.length === 0) {

            tbody.innerHTML = `

                <tr>

                    <td colspan="6">

                        <div class="empty-state">

                            <i data-lucide="shield-check"></i>

                            <h3>Sin resultados</h3>

                            <p>
                                No se encontraron registros de auditoría.
                            </p>

                        </div>

                    </td>

                </tr>

            `;

            UI.refreshIcons();

            return;

        }

        tbody.innerHTML = auditorias.map(audit => `

            <tr>

                <td>
                    #${UI.escapeHTML(audit.id)}
                </td>

                <td>

                    <span class="badge ${this.getBadgeClass(
            audit.tipoOperacion
        )}">

                        ${UI.escapeHTML(audit.tipoOperacion)}

                    </span>

                </td>

                <td>

                    <strong>
                        ${UI.escapeHTML(audit.entidad)}
                    </strong>

                    <small>
                        #${UI.escapeHTML(audit.entidadId ?? "—")}
                    </small>

                </td>

                <td>
                    ${UI.escapeHTML(audit.usuario)}
                </td>

                <td>
                    ${UI.escapeHTML(
            UI.formatDate(audit.fecha)
        )}
                </td>

                <td>

                    <button
                        class="secondary-button"
                        data-audit-id="${UI.escapeHTML(audit.id)}"
                    >

                        <i data-lucide="eye"></i>

                        Ver cambios

                    </button>

                </td>

            </tr>

        `).join("");

        UI.refreshIcons();

    },

    // ======================================
    // OCULTAR CAMPOS SENSIBLES
    // ======================================

    sanitizeData(value) {

        if (Array.isArray(value)) {

            return value.map(
                item => this.sanitizeData(item)
            );

        }

        if (value !== null && typeof value === "object") {

            return Object.fromEntries(

                Object.entries(value).map(([key, val]) => {

                    const sensitive =
                        /password|contrase|token|secret|credential|authorization|api.?key|hash/i
                            .test(key);

                    return [

                        key,

                        sensitive

                            ? "[PROTEGIDO]"

                            : this.sanitizeData(val)

                    ];

                })

            );

        }

        return value;

    },

    // ======================================
    // FORMATEAR DATOS JSON
    // ======================================

    formatJSON(value) {

        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {

            return "No hay información registrada.";

        }

        try {

            const parsed = typeof value === "string"

                ? JSON.parse(value)

                : value;

            if (parsed === null) {

                return "No hay información registrada.";

            }

            if (typeof parsed !== "object") {

                return "Formato de auditoría no disponible.";

            }

            return JSON.stringify(

                this.sanitizeData(parsed),

                null,

                4

            );

        } catch {

            return "No se pudo interpretar la información.";

        }

    },

    // ======================================
    // COMPARAR DATOS ANTERIORES Y NUEVOS
    // ======================================

    showDetails(audit) {

        if (!Session.isAdmin()) return;

        const before = this.formatJSON(
            audit.valoresAnteriores
        );

        const after = this.formatJSON(
            audit.valoresNuevos
        );

        UI.openModal(

            `Auditoría #${audit.id}`,

            `

            <div class="movement-detail">

                <span class="badge ${this.getBadgeClass(
                audit.tipoOperacion
            )}">

                    ${UI.escapeHTML(
                this.getOperationName(audit.tipoOperacion)
            )}

                </span>

                <p>

                    <strong>Entidad:</strong>

                    ${UI.escapeHTML(audit.entidad)}

                </p>

                <p>

                    <strong>ID de entidad:</strong>

                    ${UI.escapeHTML(audit.entidadId ?? "—")}

                </p>

                <p>

                    <strong>Usuario responsable:</strong>

                    ${UI.escapeHTML(audit.usuario)}

                </p>

                <p>

                    <strong>Fecha de operación:</strong>

                    ${UI.escapeHTML(
                UI.formatDate(audit.fecha)
            )}

                </p>

            </div>

            <h3>Comparación de información</h3>

            <div class="audit-comparison">

                <div class="audit-before">

                    <h3 class="text-danger">

                        <i data-lucide="history"></i>

                        Antes

                    </h3>

                    <pre>${UI.escapeHTML(before)}</pre>

                </div>

                <div class="audit-after">

                    <h3 class="text-success">

                        <i data-lucide="check-circle"></i>

                        Después

                    </h3>

                    <pre>${UI.escapeHTML(after)}</pre>

                </div>

            </div>

            <br>

            <div class="alert-item">

                <div class="alert-icon">

                    <i data-lucide="shield-check"></i>

                </div>

                <div class="alert-content">

                    <strong>Trazabilidad del sistema</strong>

                    <p>

                        Los registros permiten identificar
                        los cambios realizados en el sistema.

                    </p>

                </div>

            </div>

            <div class="form-actions">

                <button
                    type="button"
                    class="primary-button"
                    id="closeAuditDetails"
                >

                    Cerrar detalle

                </button>

            </div>

            `

        );

        document
            .getElementById("closeAuditDetails")
            .addEventListener("click", () => {

                UI.closeModal();

            });

    }

};

// ==========================================
// INICIALIZAR MÓDULO
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    if (
        Session.isAuthenticated() &&
        Session.isAdmin()
    ) {

        Auditorias.init();

    }

});
