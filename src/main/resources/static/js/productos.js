
// ==========================================
// LOGITRACK - GESTIÓN DE PRODUCTOS
// ==========================================

const Productos = {

    items: [],
    lowStockIds: new Set(),
    loading: false,

    // ======================================
    // INICIALIZAR MÓDULO
    // ======================================

    init() {

        document.addEventListener(
            "logitrack:navigate",
            event => {

                if (event.detail.view === "productos") {

                    this.load();

                }

            }
        );

        document
            .getElementById("productSearch")
            .addEventListener("input", () => {

                this.render();

            });

        document
            .getElementById("categoryFilter")
            .addEventListener("change", () => {

                this.render();

            });

        document
            .getElementById("stockFilter")
            .addEventListener("change", () => {

                this.render();

            });

        document
            .getElementById("newProductButton")
            .addEventListener("click", () => {

                this.openForm();

            });

        document
            .getElementById("productsTableBody")
            .addEventListener("click", event => {

                const button = event.target.closest(
                    "button[data-product-action]"
                );

                if (!button) return;

                const product = this.items.find(
                    item =>
                        String(item.id) === button.dataset.id
                );

                if (!product) return;

                if (button.dataset.productAction === "edit") {

                    this.openForm(product);

                }

                if (button.dataset.productAction === "delete") {

                    this.deleteProduct(product);

                }

            });

    },

    // ======================================
    // CONSULTAR PRODUCTOS
    // ======================================

    async load() {

        if (this.loading) return;

        this.loading = true;

        const tbody =
            document.getElementById("productsTableBody");

        tbody.innerHTML = `
            <tr>
                <td colspan="7">
                    <div class="empty-state">
                        Cargando productos...
                    </div>
                </td>
            </tr>
        `;

        try {

            const [products, lowStock] =
                await Promise.all([

                    API.get(ENDPOINTS.PRODUCTOS),

                    API.get(ENDPOINTS.STOCK_BAJO)

                ]);

            if (
                !Array.isArray(products) ||
                !Array.isArray(lowStock)
            ) {

                throw new Error(
                    "Respuesta del servidor no válida."
                );

            }

            this.items = products;

            this.lowStockIds = new Set(

                lowStock.map(
                    product => String(product.id)
                )

            );

            this.loadCategories();

            this.render();

        } catch (error) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="7">
                        <div class="empty-state">
                            No se pudieron cargar los productos.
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
    // CARGAR CATEGORÍAS
    // ======================================

    loadCategories() {

        const select =
            document.getElementById("categoryFilter");

        const previousValue = select.value;

        const categories = [

            ...new Set(

                this.items
                    .map(product => product.categoria)
                    .filter(Boolean)

            )

        ].sort();

        select.replaceChildren(

            new Option(
                "Todas las categorías",
                ""
            )

        );

        categories.forEach(category => {

            select.add(
                new Option(category, category)
            );

        });

        if (categories.includes(previousValue)) {

            select.value = previousValue;

        }

    },

    // ======================================
    // BUSCADOR Y FILTROS
    // ======================================

    getFilteredProducts() {

        const search = document
            .getElementById("productSearch")
            .value
            .trim()
            .toLowerCase();

        const category = document
            .getElementById("categoryFilter")
            .value;

        const stock = document
            .getElementById("stockFilter")
            .value;

        return this.items.filter(product => {

            const text = `

                ${product.id}
                ${product.nombre}
                ${product.categoria}

            `.toLowerCase();

            const matchesSearch =
                text.includes(search);

            const matchesCategory =
                !category ||
                product.categoria === category;

            const isLow = this.lowStockIds.has(
                String(product.id)
            );

            let matchesStock = true;

            if (stock === "low") {

                matchesStock = isLow;

            }

            if (stock === "available") {

                matchesStock =
                    Number(product.stock) > 0 && !isLow;

            }

            return (
                matchesSearch &&
                matchesCategory &&
                matchesStock
            );

        });

    },

    // ======================================
    // MOSTRAR PRODUCTOS
    // ======================================

    render() {

        const tbody =
            document.getElementById("productsTableBody");

        const products = this.getFilteredProducts();

        if (products.length === 0) {

            tbody.innerHTML = `

                <tr>
                    <td colspan="7">

                        <div class="empty-state">

                            <i data-lucide="package-search"></i>

                            <h3>Sin resultados</h3>

                            <p>
                                No se encontraron productos.
                            </p>

                        </div>

                    </td>
                </tr>

            `;

            UI.refreshIcons();

            return;

        }

        tbody.innerHTML = products.map(product => {

            const stock =
                Number(product.stock) || 0;

            const isLow = this.lowStockIds.has(
                String(product.id)
            );

            let statusClass = "badge-success";
            let statusText = "Disponible";

            if (stock === 0) {

                statusClass = "badge-danger";
                statusText = "Agotado";

            } else if (isLow) {

                statusClass = "badge-warning";
                statusText = "Stock bajo";

            }

            const actions = Session.isAdmin()

                ? `

                    <div class="table-actions">

                        <button
                            class="icon-button"
                            data-product-action="edit"
                            data-id="${UI.escapeHTML(product.id)}"
                            title="Editar producto"
                            aria-label="Editar producto"
                        >

                            <i data-lucide="pencil"></i>

                        </button>

                        <button
                            class="icon-button text-danger"
                            data-product-action="delete"
                            data-id="${UI.escapeHTML(product.id)}"
                            title="Eliminar producto"
                            aria-label="Eliminar producto"
                        >

                            <i data-lucide="trash-2"></i>

                        </button>

                    </div>

                `

                : `<span class="text-muted">
                       Solo consulta
                   </span>`;

            return `

                <tr>

                    <td>
                        #${UI.escapeHTML(product.id)}
                    </td>

                    <td>
                        <strong>
                            ${UI.escapeHTML(product.nombre)}
                        </strong>
                    </td>

                    <td>
                        <span class="badge badge-purple">

                            ${UI.escapeHTML(product.categoria)}

                        </span>
                    </td>

                    <td>
                        ${UI.formatMoney(product.precio)}
                    </td>

                    <td>
                        <strong>${stock}</strong>
                    </td>

                    <td>
                        <span class="badge ${statusClass}">

                            ${statusText}

                        </span>
                    </td>

                    <td>
                        ${actions}
                    </td>

                </tr>

            `;

        }).join("");

        UI.refreshIcons();

    },

    // ======================================
    // FORMULARIO CREAR Y EDITAR
    // ======================================

    openForm(product = null) {

        if (!Session.isAdmin()) {

            UI.toast(
                "No tienes permisos.",
                "error"
            );

            return;

        }

        const editing = product !== null;

        const title = editing
            ? "Editar producto"
            : "Registrar nuevo producto";

        UI.openModal(title, `

            <form id="productForm">

                <div class="form-group">

                    <label for="productName">
                        Nombre del producto
                    </label>

                    <input
                        id="productName"
                        type="text"
                        value="${UI.escapeHTML(product?.nombre)}"
                        placeholder="Ej. Computador Lenovo"
                        required
                    >

                </div>

                <div class="form-group">

                    <label for="productCategory">
                        Categoría
                    </label>

                    <input
                        id="productCategory"
                        type="text"
                        value="${UI.escapeHTML(product?.categoria)}"
                        placeholder="Ej. Tecnología"
                        required
                    >

                </div>

                <div class="form-group">

                    <label for="productPrice">
                        Precio en pesos colombianos
                    </label>

                    <input
                        id="productPrice"
                        type="number"
                        min="0.01"
                        step="0.01"
                        max="9999999999.99"
                        value="${UI.escapeHTML(product?.precio)}"
                        placeholder="Ej. 2500000"
                        required
                    >

                </div>

                <div class="alert-item">

                    <div class="alert-icon">

                        <i data-lucide="info"></i>

                    </div>

                    <div class="alert-content">

                        <strong>Control de inventario</strong>

                        <p>
                            El stock se modifica mediante
                            movimientos de inventario.
                        </p>

                    </div>

                </div>

                <p
                    id="productFormError"
                    class="text-danger"
                    role="alert"
                ></p>

                <div class="form-actions">

                    <button
                        type="button"
                        class="secondary-button"
                        id="cancelProductButton"
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        class="primary-button"
                        id="saveProductButton"
                    >

                        <i data-lucide="save"></i>

                        ${editing ? "Guardar cambios" : "Registrar producto"}

                    </button>

                </div>

            </form>

        `);

        document
            .getElementById("cancelProductButton")
            .addEventListener("click", () => {

                UI.closeModal();

            });

        document
            .getElementById("productForm")
            .addEventListener("submit", event => {

                event.preventDefault();

                this.saveProduct(product);

            });

    },

    // ======================================
    // GUARDAR PRODUCTO
    // ======================================

    async saveProduct(product) {

        if (!Session.isAdmin()) return;

        const button =
            document.getElementById("saveProductButton");

        const errorMessage =
            document.getElementById("productFormError");

        if (button.disabled) return;

        const body = {

            nombre: document
                .getElementById("productName")
                .value.trim(),

            categoria: document
                .getElementById("productCategory")
                .value.trim(),

            precio: Number(

                document
                    .getElementById("productPrice")
                    .value

            )

        };

        if (
            !body.nombre ||
            !body.categoria ||
            !Number.isFinite(body.precio) ||
            body.precio <= 0
        ) {

            errorMessage.textContent =
                "Completa correctamente todos los campos.";

            return;

        }

        errorMessage.textContent = "";

        button.disabled = true;
        button.textContent = "Guardando...";

        try {

            if (product) {

                await API.put(
                    `${ENDPOINTS.PRODUCTOS}/${product.id}`,
                    body
                );

            } else {

                await API.post(
                    ENDPOINTS.PRODUCTOS,
                    body
                );

            }

            UI.closeModal();

            UI.toast(

                product

                    ? "Producto actualizado correctamente."

                    : "Producto registrado correctamente.",

                "success"

            );

            await this.load();

        } catch (error) {

            errorMessage.textContent = error.message;

            button.disabled = false;
            button.textContent = "Guardar producto";

        }

    },

    // ======================================
    // ELIMINAR PRODUCTO
    // ======================================

    async deleteProduct(product) {

        if (!Session.isAdmin()) return;

        const confirmed = confirm(

            `¿Deseas eliminar el producto "${product.nombre}"?`

        );

        if (!confirmed) return;

        try {

            await API.delete(
                `${ENDPOINTS.PRODUCTOS}/${product.id}`
            );

            UI.toast(
                "Producto eliminado correctamente.",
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

        Productos.init();

    }

});
