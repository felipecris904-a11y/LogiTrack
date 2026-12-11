
// ==========================================
// LOGITRACK - MOVIMIENTOS DE INVENTARIO
// ==========================================

const Movimientos = {

    items: [],
    bodegas: [],
    productos: [],
    loading: false,

    // ======================================
    // INICIALIZAR MÓDULO
    // ======================================

    init() {

        document.addEventListener(
            "logitrack:navigate",
            event => {

                if (event.detail.view === "movimientos") {

                    this.load();

                }

            }
        );

        document
            .getElementById("newMovementButton")
            .addEventListener("click", () => {

                this.openForm();

            });

        document
            .getElementById("filterMovementsButton")
            .addEventListener("click", () => {

                this.render();

            });

        document
            .getElementById("movementTypeFilter")
            .addEventListener("change", () => {

                this.render();

            });

        document
            .getElementById("movementsTableBody")
            .addEventListener("click", event => {

                const button = event.target.closest(
                    "[data-movement-id]"
                );

                if (!button) return;

                const movimiento = this.items.find(
                    item =>
                        String(item.id) === button.dataset.movementId
                );

                if (movimiento) {

                    this.showDetails(movimiento);

                }

            });

    },

    // ======================================
    // CARGAR INFORMACIÓN
    // ======================================

    async load() {

        if (this.loading) return;

        this.loading = true;

        const tbody =
            document.getElementById("movementsTableBody");

        tbody.innerHTML = `
            <tr>
                <td colspan="7">
                    <div class="empty-state">
                        Cargando movimientos...
                    </div>
                </td>
            </tr>
        `;

        try {

            const [movimientos, bodegas, productos] =
                await Promise.all([

                    API.get(ENDPOINTS.MOVIMIENTOS),

                    API.get(ENDPOINTS.BODEGAS),

                    API.get(ENDPOINTS.PRODUCTOS)

                ]);

            if (
                !Array.isArray(movimientos) ||
                !Array.isArray(bodegas) ||
                !Array.isArray(productos)
            ) {

                throw new Error(
                    "Respuesta del servidor no válida."
                );

            }

            this.items = movimientos;
            this.bodegas = bodegas;
            this.productos = productos;

            this.render();

        } catch (error) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="7">
                        <div class="empty-state">
                            No se pudieron cargar los movimientos.
                        </div>
                    </td>
                </tr>
            `;

            UI.toast(error.message, "error");

        } finally {

            this.loading = false;

        }

    },

    // ======================================
    // OBTENER NOMBRE DE BODEGA
    // ======================================

    getWarehouseName(id) {

        if (id == null) return "—";

        const bodega = this.bodegas.find(
            item => Number(item.id) === Number(id)
        );

        return bodega?.nombre || `Bodega #${id}`;

    },

    // ======================================
    // FILTRAR MOVIMIENTOS
    // ======================================

    getFilteredMovements() {

        const tipo = document
            .getElementById("movementTypeFilter")
            .value;

        const inicio = document
            .getElementById("startDate")
            .value;

        const fin = document
            .getElementById("endDate")
            .value;

        if (inicio && fin && inicio > fin) {

            throw new Error(
                "La fecha inicial no puede superar la fecha final."
            );

        }

        return this.items.filter(movimiento => {

            const fecha = String(
                movimiento.fecha || ""
            ).slice(0, 10);

            const matchesType =
                !tipo || movimiento.tipo === tipo;

            const matchesStart =
                !inicio || fecha >= inicio;

            const matchesEnd =
                !fin || fecha <= fin;

            return (
                matchesType &&
                matchesStart &&
                matchesEnd
            );

        }).sort(
            (a, b) => new Date(b.fecha) - new Date(a.fecha)
        );

    },

    // ======================================
    // COLORES POR TIPO DE MOVIMIENTO
    // ======================================

    getBadgeClass(tipo) {

        const classes = {

            ENTRADA: "badge-entrada",

            SALIDA: "badge-salida",

            TRANSFERENCIA: "badge-transferencia"

        };

        return classes[tipo] || "badge-info";

    },

    // ======================================
    // MOSTRAR TABLA
    // ======================================

    render() {

        const tbody =
            document.getElementById("movementsTableBody");

        let movimientos;

        try {

            movimientos = this.getFilteredMovements();

        } catch (error) {

            UI.toast(error.message, "warning");

            return;

        }

        if (movimientos.length === 0) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="7">

                        <div class="empty-state">

                            <i data-lucide="activity"></i>

                            <h3>Sin movimientos</h3>

                            <p>No se encontraron operaciones.</p>

                        </div>

                    </td>
                </tr>
            `;

            UI.refreshIcons();

            return;

        }

        tbody.innerHTML = movimientos.map(movimiento => `

            <tr>

                <td>
                    #${UI.escapeHTML(movimiento.id)}
                </td>

                <td>

                    <span class="badge ${this.getBadgeClass(
            movimiento.tipo
        )}">

                        ${UI.escapeHTML(movimiento.tipo)}

                    </span>

                </td>

                <td>
                    ${UI.escapeHTML(
            this.getWarehouseName(
                movimiento.bodegaOrigenId
            )
        )}
                </td>

                <td>
                    ${UI.escapeHTML(
            this.getWarehouseName(
                movimiento.bodegaDestinoId
            )
        )}
                </td>

                <td>
                    ${UI.escapeHTML(movimiento.usuario)}
                </td>

                <td>
                    ${UI.escapeHTML(
            UI.formatDate(movimiento.fecha)
        )}
                </td>

                <td>

                    <button
                        class="secondary-button"
                        data-movement-id="${UI.escapeHTML(
            movimiento.id
        )}"
                    >

                        <i data-lucide="eye"></i>

                        Ver detalle

                    </button>

                </td>

            </tr>

        `).join("");

        UI.refreshIcons();

    },

    // ======================================
    // OPCIONES DE BODEGAS
    // ======================================

    warehouseOptions() {

        return `

            <option value="">
                Seleccionar bodega
            </option>

            ${this.bodegas.map(bodega => `

                <option value="${UI.escapeHTML(bodega.id)}">

                    ${UI.escapeHTML(bodega.nombre)}

                </option>

            `).join("")}

        `;

    },

    // ======================================
    // OPCIONES DE PRODUCTOS
    // ======================================

    productOptions() {

        return `

            <option value="">
                Seleccionar producto
            </option>

            ${this.productos.map(producto => `

                <option value="${UI.escapeHTML(producto.id)}">

                    ${UI.escapeHTML(producto.nombre)}
                    (Stock total: ${Number(producto.stock) || 0})

                </option>

            `).join("")}

        `;

    },

    // ======================================
    // FORMULARIO DE NUEVO MOVIMIENTO
    // ======================================

    openForm() {

        if (this.loading) {

            UI.toast(
                "La información todavía está cargando.",
                "info"
            );

            return;

        }

        if (
            this.productos.length === 0 ||
            this.bodegas.length === 0
        ) {

            UI.toast(
                "Debes tener productos y bodegas registrados.",
                "warning"
            );

            return;

        }

        UI.openModal("Registrar movimiento", `

            <form id="movementForm">

                <div class="form-group">

                    <label for="movementType">
                        Tipo de movimiento
                    </label>

                    <select id="movementType" required>

                        <option value="ENTRADA">
                            Entrada de inventario
                        </option>

                        <option value="SALIDA">
                            Salida de inventario
                        </option>

                        <option value="TRANSFERENCIA">
                            Transferencia entre bodegas
                        </option>

                    </select>

                </div>

                <div class="alert-item">

                    <div class="alert-icon">

                        <i data-lucide="info"></i>

                    </div>

                    <div class="alert-content">

                        <strong id="movementInfoTitle">
                            Entrada de inventario
                        </strong>

                        <p id="movementInfoText">
                            Agrega unidades a una bodega.
                        </p>

                    </div>

                </div>

                <div class="form-group" id="originGroup" hidden>

                    <label for="movementOrigin">
                        Bodega de origen
                    </label>

                    <select id="movementOrigin">

                        ${this.warehouseOptions()}

                    </select>

                </div>

                <div class="form-group" id="destinationGroup">

                    <label for="movementDestination">
                        Bodega de destino
                    </label>

                    <select id="movementDestination">

                        ${this.warehouseOptions()}

                    </select>

                </div>

                <div class="form-group">

                    <label>Productos del movimiento</label>

                    <div id="movementProducts"></div>

                    <button
                        type="button"
                        class="secondary-button"
                        id="addMovementProduct"
                    >

                        <i data-lucide="plus"></i>

                        Agregar otro producto

                    </button>

                </div>

                <div class="alert-item">

                    <div class="alert-content">

                        <strong>Resumen de la operación</strong>

                        <p>

                            Total de unidades:

                            <strong id="movementTotal">0</strong>

                        </p>

                    </div>

                </div>

                <p
                    class="text-danger"
                    id="movementFormError"
                    role="alert"
                ></p>

                <div class="form-actions">

                    <button
                        type="button"
                        class="secondary-button"
                        id="cancelMovementButton"
                    >

                        Cancelar

                    </button>

                    <button
                        type="submit"
                        class="primary-button"
                        id="saveMovementButton"
                    >

                        <i data-lucide="check"></i>

                        Registrar movimiento

                    </button>

                </div>

            </form>

        `);

        document
            .getElementById("movementType")
            .addEventListener("change", () => {

                this.updateMovementType();

            });

        document
            .getElementById("addMovementProduct")
            .addEventListener("click", () => {

                this.addProductRow();

            });

        document
            .getElementById("cancelMovementButton")
            .addEventListener("click", () => {

                UI.closeModal();

            });

        document
            .getElementById("movementForm")
            .addEventListener("submit", event => {

                event.preventDefault();

                this.saveMovement();

            });

        this.addProductRow();

        this.updateMovementType();

    },

    // ======================================
    // CAMBIAR TIPO DE MOVIMIENTO
    // ======================================

    updateMovementType() {

        const tipo = document
            .getElementById("movementType")
            .value;

        const originGroup =
            document.getElementById("originGroup");

        const destinationGroup =
            document.getElementById("destinationGroup");

        const origin =
            document.getElementById("movementOrigin");

        const destination =
            document.getElementById("movementDestination");

        originGroup.hidden = tipo === "ENTRADA";

        destinationGroup.hidden = tipo === "SALIDA";

        origin.disabled = tipo === "ENTRADA";

        destination.disabled = tipo === "SALIDA";

        origin.required = tipo !== "ENTRADA";

        destination.required = tipo !== "SALIDA";

        const descriptions = {

            ENTRADA: [

                "Entrada de inventario",

                "Agrega unidades a la bodega de destino."

            ],

            SALIDA: [

                "Salida de inventario",

                "Descuenta unidades de la bodega de origen."

            ],

            TRANSFERENCIA: [

                "Transferencia logística",

                "Traslada unidades entre dos bodegas sin alterar el stock total."

            ]

        };

        document
            .getElementById("movementInfoTitle")
            .textContent = descriptions[tipo][0];

        document
            .getElementById("movementInfoText")
            .textContent = descriptions[tipo][1];

    },

    // ======================================
    // AGREGAR PRODUCTOS AL MOVIMIENTO
    // ======================================

    addProductRow() {

        const container =
            document.getElementById("movementProducts");

        const row = document.createElement("div");

        row.className = "movement-product-row";

        row.innerHTML = `

            <select
                class="movement-product"
                aria-label="Producto"
                required
            >

                ${this.productOptions()}

            </select>

            <input
                type="number"
                class="movement-quantity"
                min="1"
                max="2147483647"
                step="1"
                value="1"
                aria-label="Cantidad"
                required
            >

            <button
                type="button"
                class="icon-button text-danger"
                aria-label="Quitar producto"
                title="Quitar producto"
            >

                <i data-lucide="trash-2"></i>

            </button>

        `;

        row.querySelector("input")
            .addEventListener("input", () => {

                this.updateTotal();

            });

        row.querySelector("button")
            .addEventListener("click", () => {

                if (container.children.length === 1) {

                    UI.toast(
                        "Debes agregar al menos un producto.",
                        "warning"
                    );

                    return;

                }

                row.remove();

                this.updateTotal();

            });

        container.appendChild(row);

        this.updateTotal();

        UI.refreshIcons();

    },

    // ======================================
    // CALCULAR TOTAL DE UNIDADES
    // ======================================

    updateTotal() {

        const quantities = document.querySelectorAll(
            "#movementProducts .movement-quantity"
        );

        const total = [...quantities].reduce(

            (sum, input) =>
                sum + (Number(input.value) || 0),

            0

        );

        document
            .getElementById("movementTotal")
            .textContent = total.toLocaleString("es-CO");

    },

    // ======================================
    // GUARDAR MOVIMIENTO
    // ======================================

    async saveMovement() {

        const button =
            document.getElementById("saveMovementButton");

        const errorMessage =
            document.getElementById("movementFormError");

        if (button.disabled) return;

        errorMessage.textContent = "";

        const tipo = document
            .getElementById("movementType")
            .value;

        const origen = Number(

            document
                .getElementById("movementOrigin")
                .value

        );

        const destino = Number(

            document
                .getElementById("movementDestination")
                .value

        );

        const detalles = [

            ...document.querySelectorAll(
                "#movementProducts .movement-product-row"
            )

        ].map(row => ({

            productoId: Number(

                row.querySelector(
                    ".movement-product"
                ).value

            ),

            cantidad: Number(

                row.querySelector(
                    ".movement-quantity"
                ).value

            )

        }));

        // VALIDACIONES DE BODEGAS

        if (tipo !== "ENTRADA" && !origen) {

            errorMessage.textContent =
                "Selecciona la bodega de origen.";

            return;

        }

        if (tipo !== "SALIDA" && !destino) {

            errorMessage.textContent =
                "Selecciona la bodega de destino.";

            return;

        }

        if (
            tipo === "TRANSFERENCIA" &&
            origen === destino
        ) {

            errorMessage.textContent =
                "Las bodegas deben ser diferentes.";

            return;

        }

        // VALIDACIONES DE PRODUCTOS

        if (
            detalles.length === 0 ||
            detalles.some(detalle =>

                !Number.isInteger(detalle.productoId) ||

                detalle.productoId <= 0 ||

                !Number.isInteger(detalle.cantidad) ||

                detalle.cantidad <= 0 ||

                detalle.cantidad > 2147483647

            )
        ) {

            errorMessage.textContent =
                "Selecciona productos y cantidades válidas.";

            return;

        }

        const uniqueProducts = new Set(

            detalles.map(
                detalle => detalle.productoId
            )

        );

        if (uniqueProducts.size !== detalles.length) {

            errorMessage.textContent =
                "No puedes repetir un producto en el mismo movimiento.";

            return;

        }

        // CONSTRUIR SOLICITUD

        const body = {

            tipo,

            detalles

        };

        if (tipo !== "ENTRADA") {

            body.bodegaOrigenId = origen;

        }

        if (tipo !== "SALIDA") {

            body.bodegaDestinoId = destino;

        }

        button.disabled = true;

        button.textContent = "Procesando movimiento...";

        try {

            await API.post(

                ENDPOINTS.MOVIMIENTOS,

                body

            );

            UI.closeModal();

            UI.toast(
                "Movimiento registrado correctamente.",
                "success"
            );

            await this.load();

            // ACTUALIZAR ESTADÍSTICAS Y NOTIFICACIONES

            await Dashboard.load();

        } catch (error) {

            errorMessage.textContent = error.message;

            button.disabled = false;

            button.textContent = "Registrar movimiento";

        }

    },

    // ======================================
    // CONSULTAR DETALLES DEL MOVIMIENTO
    // ======================================

    showDetails(movimiento) {

        const detalles =
            movimiento.detalles || [];

        const total = detalles.reduce(

            (sum, detalle) =>
                sum + (Number(detalle.cantidad) || 0),

            0

        );

        UI.openModal(

            `Movimiento #${movimiento.id}`,

            `

            <div class="movement-detail">

                <span class="badge ${this.getBadgeClass(
                movimiento.tipo
            )}">

                    ${UI.escapeHTML(movimiento.tipo)}

                </span>

                <p>

                    <strong>Usuario:</strong>

                    ${UI.escapeHTML(movimiento.usuario)}

                </p>

                <p>

                    <strong>Fecha:</strong>

                    ${UI.escapeHTML(
                UI.formatDate(movimiento.fecha)
            )}

                </p>

                <p>

                    <strong>Origen:</strong>

                    ${UI.escapeHTML(
                this.getWarehouseName(
                    movimiento.bodegaOrigenId
                )
            )}

                </p>

                <p>

                    <strong>Destino:</strong>

                    ${UI.escapeHTML(
                this.getWarehouseName(
                    movimiento.bodegaDestinoId
                )
            )}

                </p>

            </div>

            <h3>Productos registrados</h3>

            <br>

            <div class="table-container">

                <table>

                    <thead>

                        <tr>

                            <th>Producto</th>

                            <th>Cantidad</th>

                        </tr>

                    </thead>

                    <tbody>

                        ${detalles.map(detalle => `

                            <tr>

                                <td>

                                    ${UI.escapeHTML(
                detalle.nombreProducto ||
                this.productos.find(
                    p => Number(p.id) ===
                        Number(detalle.productoId)
                )?.nombre ||
                `Producto #${detalle.productoId}`
            )}

                                </td>

                                <td>

                                    ${Number(detalle.cantidad) || 0}

                                </td>

                            </tr>

                        `).join("")}

                    </tbody>

                </table>

            </div>

            <br>

            <div class="alert-item">

                <div class="alert-content">

                    <strong>Total de unidades</strong>

                    <h2>${total}</h2>

                </div>

            </div>

            `

        );

    }

};

// ==========================================
// INICIALIZAR MÓDULO
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    if (Session.isAuthenticated()) {

        Movimientos.init();

    }

});
