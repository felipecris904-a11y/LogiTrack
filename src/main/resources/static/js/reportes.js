
// ==========================================
// LOGITRACK - REPORTES E INTELIGENCIA
// ==========================================

const Reportes = {

    resumen: null,
    topProductsChart: null,
    warehouseChart: null,
    loading: false,

    // ======================================
    // INICIALIZAR MÓDULO
    // ======================================

    init() {

        document.addEventListener(
            "logitrack:navigate",
            event => {

                if (event.detail.view === "reportes") {

                    this.load();

                }

            }
        );

        document.addEventListener(
            "logitrack:theme",
            () => {

                if (
                    UI.currentView === "reportes" &&
                    this.resumen
                ) {

                    this.renderCharts();

                }

            }
        );

        document
            .getElementById("exportReportButton")
            .addEventListener("click", () => {

                this.exportCSV();

            });

        document
            .getElementById("printReportButton")
            .addEventListener("click", () => {

                this.printReport();

            });

    },

    // ======================================
    // CONSULTAR REPORTES DEL BACKEND
    // ======================================

    async load() {

        if (this.loading) return;

        this.loading = true;

        this.resumen = null;

        const container =
            document.getElementById("reportMetrics");

        const exportButton =
            document.getElementById("exportReportButton");

        const printButton =
            document.getElementById("printReportButton");

        exportButton.disabled = true;
        printButton.disabled = true;

        this.destroyCharts();

        container.innerHTML = `
            <div class="empty-state">
                Generando reporte...
            </div>
        `;

        try {

            const resumen = await API.get(
                ENDPOINTS.REPORTES
            );

            if (
                !resumen ||
                !Array.isArray(resumen.stockPorBodega) ||
                !Array.isArray(resumen.productosMasMovidos)
            ) {

                throw new Error(
                    "El reporte recibido no es válido."
                );

            }

            this.resumen = resumen;

            this.renderMetrics();

            this.renderCharts();

            UI.refreshIcons();

            exportButton.disabled = false;
            printButton.disabled = false;

        } catch (error) {

            container.innerHTML = `
                <div class="empty-state">

                    <i data-lucide="triangle-alert"></i>

                    <p>No se pudo generar el reporte.</p>

                </div>
            `;

            UI.toast(error.message, "error");

            UI.refreshIcons();

        } finally {

            this.loading = false;

        }

    },

    // ======================================
    // TARJETAS ESTADÍSTICAS
    // ======================================

    renderMetrics() {

        const container =
            document.getElementById("reportMetrics");

        const metrics = [

            {
                id: "reportStock",
                title: "Stock total",
                label: "INVENTARIO",
                value: this.resumen.stockTotal,
                icon: "boxes",
                color: "blue"
            },

            {
                id: "reportWarehouses",
                title: "Total de bodegas",
                label: "ALMACENAMIENTO",
                value: this.resumen.totalBodegas,
                icon: "warehouse",
                color: "purple"
            },

            {
                id: "reportProducts",
                title: "Total de productos",
                label: "CATÁLOGO",
                value: this.resumen.totalProductos,
                icon: "package",
                color: "green"
            },

            {
                id: "reportMovements",
                title: "Movimientos registrados",
                label: "ACTIVIDAD",
                value: this.resumen.totalMovimientos,
                icon: "activity",
                color: "orange"
            }

        ];

        container.innerHTML = metrics.map(metric => `

            <article class="metric-card ${metric.color}">

                <div class="metric-header">

                    <div class="metric-icon">

                        <i data-lucide="${metric.icon}"></i>

                    </div>

                    <span>${metric.label}</span>

                </div>

                <p>${metric.title}</p>

                <h2 id="${metric.id}">0</h2>

                <small>Datos actualizados del sistema</small>

            </article>

        `).join("");

        metrics.forEach(metric => {

            UI.animateNumber(
                metric.id,
                metric.value
            );

        });

    },

    // ======================================
    // DESTRUIR GRÁFICAS ANTERIORES
    // ======================================

    destroyCharts() {

        if (this.topProductsChart) {

            this.topProductsChart.destroy();
            this.topProductsChart = null;

        }

        if (this.warehouseChart) {

            this.warehouseChart.destroy();
            this.warehouseChart = null;

        }

    },

    // ======================================
    // GENERAR GRÁFICAS
    // ======================================

    renderCharts() {

        this.destroyCharts();

        if (!window.Chart) {

            UI.toast(
                "No se pudo cargar la librería de gráficas.",
                "warning"
            );

            return;

        }

        this.renderTopProducts();

        this.renderWarehouseReport();

    },

    // ======================================
    // PRODUCTOS MÁS MOVIDOS
    // ======================================

    renderTopProducts() {

        const canvas =
            document.getElementById("topProductsChart");

        const productos = [
            ...this.resumen.productosMasMovidos
        ]

            .sort(
                (a, b) =>
                    b.cantidadMovida - a.cantidadMovida
            )

            .slice(0, 10);

        const styles =
            getComputedStyle(document.body);

        const textColor = styles
            .getPropertyValue("--text-secondary")
            .trim();

        const borderColor = styles
            .getPropertyValue("--border")
            .trim();

        this.topProductsChart = new Chart(canvas, {

            type: "bar",

            data: {

                labels: productos.map(
                    producto => producto.nombre
                ),

                datasets: [{

                    label: "Unidades movidas",

                    data: productos.map(
                        producto =>
                            Number(producto.cantidadMovida) || 0
                    ),

                    backgroundColor: "#8b5cf6",

                    borderRadius: 9,

                    borderSkipped: false,

                    maxBarThickness: 48

                }]

            },

            options: {

                indexAxis: "y",

                responsive: true,

                maintainAspectRatio: false,

                animation: {

                    duration: window.matchMedia(
                        "(prefers-reduced-motion: reduce)"
                    ).matches ? 0 : 900

                },

                plugins: {

                    legend: {
                        display: false
                    },

                    tooltip: {

                        callbacks: {

                            label(context) {

                                return ` ${context.raw} unidades movidas`;

                            }

                        }

                    }

                },

                scales: {

                    x: {

                        beginAtZero: true,

                        ticks: {

                            color: textColor,
                            precision: 0

                        },

                        grid: {
                            color: borderColor
                        }

                    },

                    y: {

                        ticks: {
                            color: textColor
                        },

                        grid: {
                            display: false
                        }

                    }

                }

            }

        });

    },

    // ======================================
    // INVENTARIO POR BODEGA
    // ======================================

    renderWarehouseReport() {

        const canvas =
            document.getElementById("warehouseReportChart");

        const bodegas =
            this.resumen.stockPorBodega;

        const styles =
            getComputedStyle(document.body);

        const textColor = styles
            .getPropertyValue("--text-secondary")
            .trim();

        const borderColor = styles
            .getPropertyValue("--border")
            .trim();

        const colors = [

            "#4285ff",
            "#8b5cf6",
            "#22c55e",
            "#f59e0b",
            "#06b6d4",
            "#ec4899"

        ];

        this.warehouseChart = new Chart(canvas, {

            type: "bar",

            data: {

                labels: bodegas.map(
                    bodega => bodega.nombre
                ),

                datasets: [{

                    label: "Unidades almacenadas",

                    data: bodegas.map(
                        bodega => Number(bodega.stock) || 0
                    ),

                    backgroundColor: bodegas.map(
                        (_, index) =>
                            colors[index % colors.length]
                    ),

                    borderRadius: 10,

                    borderSkipped: false,

                    maxBarThickness: 60

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                animation: {

                    duration: window.matchMedia(
                        "(prefers-reduced-motion: reduce)"
                    ).matches ? 0 : 900

                },

                plugins: {

                    legend: {
                        display: false
                    }

                },

                scales: {

                    x: {

                        ticks: {
                            color: textColor
                        },

                        grid: {
                            display: false
                        }

                    },

                    y: {

                        beginAtZero: true,

                        ticks: {

                            color: textColor,
                            precision: 0

                        },

                        grid: {
                            color: borderColor
                        }

                    }

                }

            }

        });

    },

    // ======================================
    // PREPARAR CELDAS CSV
    // ======================================

    csvCell(value) {

        let text = String(value ?? "");

        // Evitar interpretar textos como fórmulas.

        if (
            typeof value !== "number" &&
            /^[\s]*[=+\-@]/.test(text)
        ) {

            text = "'" + text;

        }

        return `"${text.replace(/"/g, '""')}"`;

    },

    // ======================================
    // EXPORTAR REPORTE A CSV
    // ======================================

    exportCSV() {

        if (!this.resumen || this.loading) {

            UI.toast(
                "Primero debes generar el reporte.",
                "warning"
            );

            return;

        }

        const rows = [

            ["LOGITRACK S.A.", "", ""],

            ["Fecha", new Date().toLocaleString("es-CO"), ""],

            ["", "", ""],

            ["RESUMEN GENERAL", "", ""],

            ["Indicador", "Cantidad", ""],

            ["Stock total", this.resumen.stockTotal, ""],

            ["Total de bodegas", this.resumen.totalBodegas, ""],

            ["Total de productos", this.resumen.totalProductos, ""],

            ["Total de movimientos", this.resumen.totalMovimientos, ""],

            ["", "", ""],

            ["INVENTARIO POR BODEGA", "", ""],

            ["Bodega", "Ubicación", "Stock"],

            ...this.resumen.stockPorBodega.map(
                bodega => [

                    bodega.nombre,

                    bodega.ubicacion,

                    bodega.stock

                ]
            ),

            ["", "", ""],

            ["PRODUCTOS MÁS MOVIDOS", "", ""],

            ["Producto", "Cantidad movida", ""],

            ...this.resumen.productosMasMovidos.map(
                producto => [

                    producto.nombre,

                    producto.cantidadMovida,

                    ""

                ]
            )

        ];

        const csv = rows.map(row =>

            row.map(value =>
                this.csvCell(value)
            ).join(";")

        ).join("\r\n");

        const blob = new Blob(

            ["\uFEFF", csv],

            {
                type: "text/csv;charset=utf-8;"
            }

        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        const fecha = new Date().toLocaleDateString("sv-SE");

        link.href = url;

        link.download =
            `LogiTrack_Reporte_${fecha}.csv`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => {

            URL.revokeObjectURL(url);

        }, 1000);

        UI.toast(
            "Reporte CSV generado correctamente.",
            "success"
        );

    },

    // ======================================
    // IMPRIMIR REPORTE O GUARDAR EN PDF
    // ======================================

    printReport() {

        if (!this.resumen || this.loading) {

            UI.toast(
                "No hay información para imprimir.",
                "warning"
            );

            return;

        }

        this.topProductsChart?.stop();

        this.warehouseChart?.stop();

        window.print();

    }

};

// ==========================================
// INICIALIZAR MÓDULO
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    if (Session.isAuthenticated()) {

        Reportes.init();

    }

});
