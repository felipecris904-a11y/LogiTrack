
// ==========================================
// LOGITRACK - GESTIÓN DE BODEGAS
// ==========================================

const Bodegas = {

    items: [],
    loading: false,

    // INICIALIZAR MÓDULO

    init() {

        document.addEventListener(
            "logitrack:navigate",
            event => {

                if (event.detail.view === "bodegas") {

                    this.load();

                }

            }
        );

        document
            .getElementById("warehouseSearch")
            .addEventListener("input", () => {

                this.render();

            });

        document
            .getElementById("newWarehouseButton")
            .addEventListener("click", () => {

                this.openForm();

            });

        document
            .getElementById("warehousesContainer")
            .addEventListener("click", event => {

                const button = event.target.closest(
                    "[data-warehouse-action]"
                );

                if (!button) return;

                const bodega = this.items.find(
                    item => String(item.id) === button.dataset.id
                );

                if (!bodega) return;

                switch (button.dataset.warehouseAction) {

                    case "view":
                        this.showDetails(bodega);
                        break;

                    case "edit":
                        this.openForm(bodega);
                        break;

                    case "delete":
                        this.deleteWarehouse(bodega);
                        break;

                }

            });

    },

    // ======================================
    // CONSULTAR BODEGAS
    // ======================================

    async load() {

        if (this.loading) return;

        this.loading = true;

        const container =
            document.getElementById("warehousesContainer");

        container.innerHTML = `
            <div class="empty-state">
                Cargando bodegas...
            </div>
        `;

        try {

            const [bodegas, resumen] = await Promise.all([

                API.get(ENDPOINTS.BODEGAS),

                API.get(ENDPOINTS.REPORTES)

            ]);

            if (!Array.isArray(bodegas) || !resumen) {

                throw new Error(
                    "Respuesta del servidor no válida."
                );

            }

            const inventario =
                resumen.stockPorBodega || [];

            this.items = bodegas.map(bodega => {

                const registro = inventario.find(
                    item =>
                        Number(item.bodegaId) === Number(bodega.id)
                );

                const ocupado =
                    Number(registro?.stock) || 0;

                const capacidad =
                    Number(bodega.capacidad) || 0;

                return {

                    ...bodega,

                    ocupado,

                    capacidad,

                    disponible: Math.max(
                        0,
                        capacidad - ocupado
                    ),

                    porcentaje: capacidad > 0

                        ? ocupado / capacidad * 100

                        : 0

                };

            });

            this.render();

        } catch (error) {

            container.innerHTML = `
                <div class="empty-state">
                    No se pudieron cargar las bodegas.
                </div>
            `;

            UI.toast(error.message, "error");

        } finally {

            this.loading = false;

        }

    },

    // ======================================
    // BUSCADOR
    // ======================================

    getFilteredWarehouses() {

        const search = document
            .getElementById("warehouseSearch")
            .value
            .trim()
            .toLowerCase();

        return this.items.filter(bodega => {

            const text = `

                ${bodega.nombre}
                ${bodega.ubicacion}
                ${bodega.encargado}
                ${bodega.id}

            `.toLowerCase();

            return text.includes(search);

        });

    },

    // ======================================
    // MOSTRAR TARJETAS
    // ======================================

    render() {

        const container =
            document.getElementById("warehousesContainer");

        const bodegas = this.getFilteredWarehouses();

        if (bodegas.length === 0) {

            container.innerHTML = `

                <div class="empty-state">

                    <i data-lucide="warehouse"></i>

                    <h3>Sin resultados</h3>

                    <p>No se encontraron bodegas.</p>

                </div>

            `;

            UI.refreshIcons();

            return;

        }

        container.innerHTML = bodegas.map(bodega => {

            const percentage =
                bodega.porcentaje.toFixed(1);

            let color = "success";

            let status = "Disponible";

            let badgeClass = "badge-success";

            if (bodega.porcentaje >= 90) {

                color = "danger";
                status = "Capacidad crítica";
                badgeClass = "badge-danger";

            } else if (bodega.porcentaje >= 70) {

                color = "warning";
                status = "Ocupación alta";
                badgeClass = "badge-warning";

            }

            const adminActions = Session.isAdmin()

                ? `

                    <button
                        class="icon-button"
                        data-warehouse-action="edit"
                        data-id="${UI.escapeHTML(bodega.id)}"
                        title="Editar bodega"
                        aria-label="Editar bodega"
                    >

                        <i data-lucide="pencil"></i>

                    </button>

                    <button
                        class="icon-button text-danger"
                        data-warehouse-action="delete"
                        data-id="${UI.escapeHTML(bodega.id)}"
                        title="Eliminar bodega"
                        aria-label="Eliminar bodega"
                    >

                        <i data-lucide="trash-2"></i>

                    </button>

                `

                : "";

            return `

                <article class="warehouse-card">

                    <div class="warehouse-header">

                        <div class="warehouse-icon">

                            <i data-lucide="warehouse"></i>

                        </div>

                        <div>

                            <h3>
                                ${UI.escapeHTML(bodega.nombre)}
                            </h3>

                            <p>
                                <i data-lucide="map-pin"></i>
                                ${UI.escapeHTML(bodega.ubicacion)}
                            </p>

                        </div>

                    </div>

                    <span class="badge ${badgeClass}">

                        ${status}

                    </span>

                    <div class="warehouse-info">

                        <div>

                            <span>Identificador</span>

                            <strong>
                                #${UI.escapeHTML(bodega.id)}
                            </strong>

                        </div>

                        <div>

                            <span>Encargado</span>

                            <strong>
                                ${UI.escapeHTML(bodega.encargado)}
                            </strong>

                        </div>

                        <div>

                            <span>Capacidad total</span>

                            <strong>
                                ${bodega.capacidad} unidades
                            </strong>

                        </div>

                        <div>

                            <span>Stock almacenado</span>

                            <strong>
                                ${bodega.ocupado}
                            </strong>

                        </div>

                        <div>

                            <span>Espacio disponible</span>

                            <strong class="text-success">
                                ${bodega.disponible}
                            </strong>

                        </div>

                    </div>

                    <div class="capacity-header">

                        <strong>Ocupación actual</strong>

                        <span>${percentage}%</span>

                    </div>

                    <div class="progress-bar">

                        <div
                            class="progress-fill ${color}"
                            style="width: ${Math.min(
                100,
                Math.max(0, bodega.porcentaje)
            )}%"
                        ></div>

                    </div>

                    <div class="warehouse-actions">

                        <button
                            class="secondary-button"
                            data-warehouse-action="view"
                            data-id="${UI.escapeHTML(bodega.id)}"
                        >

                            <i data-lucide="eye"></i>

                            Ver detalles

                        </button>

                        ${adminActions}

                    </div>

                </article>

            `;

        }).join("");

        UI.refreshIcons();

    },

    // ======================================
    // FORMULARIO CREAR Y EDITAR BODEGA
    // ======================================

    openForm(bodega = null) {

        if (!Session.isAdmin()) {

            UI.toast("No tienes permisos.", "error");

            return;

        }

        const editing = bodega !== null;

        UI.openModal(

            editing
                ? "Editar bodega"
                : "Registrar nueva bodega",

            `

            <form id="warehouseForm">

                <div class="form-group">

                    <label for="warehouseName">
                        Nombre de la bodega
                    </label>

                    <input
                        id="warehouseName"
                        type="text"
                        value="${UI.escapeHTML(bodega?.nombre)}"
                        placeholder="Ej. Bodega Norte"
                        required
                    >

                </div>

                <div class="form-group">

                    <label for="warehouseLocation">
                        Ubicación
                    </label>

                    <input
                        id="warehouseLocation"
                        type="text"
                        value="${UI.escapeHTML(bodega?.ubicacion)}"
                        placeholder="Ej. Medellín"
                        required
                    >

                </div>

                <div class="form-group">

                    <label for="warehouseManager">
                        Encargado
                    </label>

                    <input
                        id="warehouseManager"
                        type="text"
                        value="${UI.escapeHTML(bodega?.encargado)}"
                        placeholder="Nombre del encargado"
                        required
                    >

                </div>

                <div class="form-group">

                    <label for="warehouseCapacityInput">
                        Capacidad máxima
                    </label>

                    <input
                        id="warehouseCapacityInput"
                        type="number"
                        min="1"
                        max="2147483647"
                        step="1"
                        value="${UI.escapeHTML(bodega?.capacidad)}"
                        placeholder="Ej. 500"
                        required
                    >

                </div>

                <p
                    id="warehouseFormError"
                    class="text-danger"
                    role="alert"
                ></p>

                <div class="form-actions">

                    <button
                        type="button"
                        class="secondary-button"
                        id="cancelWarehouseButton"
                    >

                        Cancelar

                    </button>

                    <button
                        type="submit"
                        class="primary-button"
                        id="saveWarehouseButton"
                    >

                        <i data-lucide="save"></i>

                        ${editing
                ? "Guardar cambios"
                : "Registrar bodega"}

                    </button>

                </div>

            </form>

            `

        );

        document
            .getElementById("cancelWarehouseButton")
            .addEventListener("click", () => {

                UI.closeModal();

            });

        document
            .getElementById("warehouseForm")
            .addEventListener("submit", event => {

                event.preventDefault();

                this.saveWarehouse(bodega);

            });

    },

    // ======================================
    // GUARDAR BODEGA
    // ======================================

    async saveWarehouse(bodega) {

        if (!Session.isAdmin()) return;

        const button =
            document.getElementById("saveWarehouseButton");

        const errorMessage =
            document.getElementById("warehouseFormError");

        if (button.disabled) return;

        const body = {

            nombre: document
                .getElementById("warehouseName")
                .value.trim(),

            ubicacion: document
                .getElementById("warehouseLocation")
                .value.trim(),

            encargado: document
                .getElementById("warehouseManager")
                .value.trim(),

            capacidad: Number(

                document
                    .getElementById("warehouseCapacityInput")
                    .value

            )

        };

        if (
            !body.nombre ||
            !body.ubicacion ||
            !body.encargado ||
            !Number.isInteger(body.capacidad) ||
            body.capacidad < 1 ||
            body.capacidad > 2147483647
        ) {

            errorMessage.textContent =
                "Completa correctamente todos los campos.";

            return;

        }

        if (
            bodega &&
            body.capacidad < bodega.ocupado
        ) {

            errorMessage.textContent =
                "La capacidad no puede ser menor al stock almacenado.";

            return;

        }

        errorMessage.textContent = "";

        button.disabled = true;
        button.textContent = "Guardando...";

        try {

            if (bodega) {

                await API.put(
                    `${ENDPOINTS.BODEGAS}/${bodega.id}`,
                    body
                );

            } else {

                await API.post(
                    ENDPOINTS.BODEGAS,
                    body
                );

            }

            UI.closeModal();

            UI.toast(

                bodega
                    ? "Bodega actualizada correctamente."
                    : "Bodega registrada correctamente.",

                "success"

            );

            await this.load();

        } catch (error) {

            errorMessage.textContent = error.message;

            button.disabled = false;

            button.textContent =
                bodega
                    ? "Guardar cambios"
                    : "Registrar bodega";

        }

    },

    // ======================================
    // MOSTRAR DETALLES
    // ======================================

    showDetails(bodega) {

        UI.openModal("Detalles de la bodega", `

            <div class="warehouse-header">

                <div class="warehouse-icon">

                    <i data-lucide="warehouse"></i>

                </div>

                <div>

                    <h2>
                        ${UI.escapeHTML(bodega.nombre)}
                    </h2>

                    <p>
                        ${UI.escapeHTML(bodega.ubicacion)}
                    </p>

                </div>

            </div>

            <div class="warehouse-info">

                <div>
                    <span>Encargado</span>
                    <strong>
                        ${UI.escapeHTML(bodega.encargado)}
                    </strong>
                </div>

                <div>
                    <span>Capacidad máxima</span>
                    <strong>${bodega.capacidad}</strong>
                </div>

                <div>
                    <span>Unidades almacenadas</span>
                    <strong>${bodega.ocupado}</strong>
                </div>

                <div>
                    <span>Unidades disponibles</span>
                    <strong class="text-success">
                        ${bodega.disponible}
                    </strong>
                </div>

            </div>

            <div class="capacity-header">

                <strong>Nivel de ocupación</strong>

                <span>
                    ${bodega.porcentaje.toFixed(1)}%
                </span>

            </div>

            <div class="progress-bar">

                <div
                    class="progress-fill"
                    style="width: ${Math.min(
            100,
            Math.max(0, bodega.porcentaje)
        )}%"
                ></div>

            </div>

        `);

    },

    // ======================================
    // ELIMINAR BODEGA
    // ======================================

    async deleteWarehouse(bodega) {

        if (!Session.isAdmin()) return;

        if (bodega.ocupado > 0) {

            UI.toast(

                "No puedes eliminar una bodega con inventario.",

                "warning"

            );

            return;

        }

        const confirmed = confirm(

            `¿Deseas eliminar la bodega "${bodega.nombre}"?`

        );

        if (!confirmed) return;

        try {

            await API.delete(
                `${ENDPOINTS.BODEGAS}/${bodega.id}`
            );

            UI.toast(
                "Bodega eliminada correctamente.",
                "success"
            );

            await this.load();

        } catch (error) {

            UI.toast(error.message, "error");

        }

    }

};

// ==========================================
// INICIALIZAR MÓDULO
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    if (Session.isAuthenticated()) {

        Bodegas.init();

    }

});
