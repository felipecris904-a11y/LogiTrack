
// ==========================================
// LOGITRACK - DASHBOARD COMMAND CENTER
// ==========================================

const Dashboard = {

    stockChart: null,
    movementsChart: null,

    resumen: null,
    movimientos: [],
    bodegas: [],
    productosBajos: [],

    loading: false,

    // ======================================
    // INICIALIZAR DASHBOARD
    // ======================================

    init() {

        if (!Session.requireAuth()) return;

        UI.init();

        this.initEvents();

        this.load();

    },

    // ======================================
    // EVENTOS DEL DASHBOARD
    // ======================================

    initEvents() {

        document
            .getElementById("refreshButton")
            .addEventListener("click", () => {

                if (UI.currentView === "resumen") {

                    this.load(true);

                } else {

                    UI.navigate(UI.currentView);

                }

            });

        document.addEventListener(
            "logitrack:navigate",
            (event) => {

                if (event.detail.view === "resumen") {

                    this.load();

                }

            }
        );

        document.addEventListener(
            "logitrack:theme",
            () => {

                if (
                    this.resumen &&
                    UI.currentView === "resumen"
                ) {

                    this.renderCharts();

                }

            }
        );

    },

    // ======================================
    // CONSULTAR DATOS DEL BACKEND
    // ======================================

    async load(showNotification = false) {

        if (this.loading) return;

        this.loading = true;

        const refreshButton =
            document.getElementById("refreshButton");

        refreshButton.classList.add("refreshing");
        refreshButton.disabled = true;

        try {

            const [
                resumen,
                movimientos,
                bodegas,
                productosBajos
            ] = await Promise.all([

                API.get(ENDPOINTS.REPORTES),

                API.get(ENDPOINTS.MOVIMIENTOS),

                API.get(ENDPOINTS.BODEGAS),

                API.get(ENDPOINTS.STOCK_BAJO)

            ]);

            if (
                !resumen ||
                !Array.isArray(movimientos) ||
                !Array.isArray(bodegas) ||
                !Array.isArray(productosBajos)
            ) {

                throw new Error(
                    "La respuesta del servidor no es válida."
                );

            }

            this.resumen = resumen;
            this.movimientos = movimientos;
            this.bodegas = bodegas;
            this.productosBajos = productosBajos;

            this.renderMetrics();

            this.renderCharts();

            this.renderWarehouseCapacity();

            this.renderStockAlerts();

            this.renderRecentMovements();

            this.updateNotifications();

            UI.setConnection(true);

            UI.refreshIcons();

            if (showNotification) {

                UI.toast(
                    "Información actualizada correctamente.",
                    "success"
                );

            }

        } catch (error) {

            UI.setConnection(false);

            if (error.status !== 0) {

                document
                    .getElementById("connectionStatus")
                    .textContent = "Error de actualización";

            }

            UI.toast(error.message, "error");

            console.error(
                "Error al cargar el dashboard:",
                error
            );

        } finally {

            this.loading = false;

            refreshButton.classList.remove("refreshing");

            refreshButton.disabled = false;

        }

    },

    // ======================================
    // TARJETAS ESTADÍSTICAS
    // ======================================

    renderMetrics() {

        UI.animateNumber(
            "totalStock",
            this.resumen.stockTotal
        );

        UI.animateNumber(
            "totalBodegas",
            this.resumen.totalBodegas
        );

        UI.animateNumber(
            "totalProductos",
            this.resumen.totalProductos
        );

        UI.animateNumber(
            "totalMovimientos",
            this.resumen.totalMovimientos
        );

    },

    // ======================================
    // GRÁFICAS
    // ======================================

    renderCharts() {

        if (!window.Chart) {

            ["stockChart", "movementsChart"]
                .forEach(id => {

                    const canvas =
                        document.getElementById(id);

                    canvas.hidden = true;

                    if (!canvas.parentElement.querySelector(
                        ".chart-error"
                    )) {

                        const message =
                            document.createElement("p");

                        message.className =
                            "chart-error text-muted";

                        message.textContent =
                            "No se pudo cargar Chart.js.";

                        canvas.parentElement.appendChild(
                            message
                        );

                    }

                });

            return;

        }

        this.renderStockChart();

        this.renderMovementsChart();

    },

    // ======================================
    // GRÁFICA DE INVENTARIO POR BODEGA
    // ======================================

    renderStockChart() {

        const canvas =
            document.getElementById("stockChart");

        if (this.stockChart) {

            this.stockChart.destroy();

        }

        const stockPorBodega =
            this.resumen.stockPorBodega || [];

        const labels = stockPorBodega.map(
            bodega => bodega.nombre
        );

        const values = stockPorBodega.map(
            bodega => Number(bodega.stock) || 0
        );

        const colors = [

            "#4285ff",
            "#8b5cf6",
            "#22c55e",
            "#f59e0b",
            "#06b6d4",
            "#ef4444",
            "#ec4899"

        ];

        const styles =
            getComputedStyle(document.body);

        const textColor =
            styles.getPropertyValue("--text").trim();

        const surfaceColor =
            styles.getPropertyValue("--surface").trim();

        this.stockChart = new Chart(canvas, {

            type: "doughnut",

            data: {

                labels: labels,

                datasets: [{

                    data: values,

                    backgroundColor: values.map(
                        (_, index) =>
                            colors[index % colors.length]
                    ),

                    borderColor: surfaceColor,

                    borderWidth: 4,

                    hoverOffset: 10

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                cutout: "72%",

                animation: {

                    duration: window.matchMedia(
                        "(prefers-reduced-motion: reduce)"
                    ).matches ? 0 : 900

                },

                plugins: {

                    legend: {

                        position: "bottom",

                        labels: {

                            color: textColor,

                            padding: 20,

                            usePointStyle: true,

                            pointStyle: "circle"

                        }

                    },

                    tooltip: {

                        callbacks: {

                            label(context) {

                                const value =
                                    Number(context.raw) || 0;

                                const total =
                                    values.reduce(
                                        (sum, number) =>
                                            sum + number,
                                        0
                                    );

                                const percentage = total > 0

                                    ? (
                                        value / total * 100
                                    ).toFixed(1)

                                    : "0";

                                return ` ${value} unidades (${percentage}%)`;

                            }

                        }

                    }

                }

            },

            plugins: [{

                id: "centerText",

                afterDraw(chart) {

                    const { ctx, chartArea } = chart;

                    if (!chartArea) return;

                    const x =
                        (chartArea.left + chartArea.right) / 2;

                    const y =
                        (chartArea.top + chartArea.bottom) / 2;

                    const total = values.reduce(
                        (sum, value) => sum + value,
                        0
                    );

                    ctx.save();

                    ctx.textAlign = "center";

                    ctx.textBaseline = "middle";

                    ctx.fillStyle = textColor;

                    ctx.font = "bold 30px Segoe UI";

                    ctx.fillText(
                        total.toLocaleString("es-CO"),
                        x,
                        y - 9
                    );

                    ctx.font = "12px Segoe UI";

                    ctx.fillStyle = styles
                        .getPropertyValue("--text-secondary")
                        .trim();

                    ctx.fillText(
                        "Unidades",
                        x,
                        y + 19
                    );

                    ctx.restore();

                }

            }]

        });

    },

    // ======================================
    // GRÁFICA DE MOVIMIENTOS
    // ======================================

    renderMovementsChart() {

        const canvas =
            document.getElementById("movementsChart");

        if (this.movementsChart) {

            this.movementsChart.destroy();

        }

        const entradas = this.movimientos.filter(
            movimiento => movimiento.tipo === "ENTRADA"
        ).length;

        const salidas = this.movimientos.filter(
            movimiento => movimiento.tipo === "SALIDA"
        ).length;

        const transferencias = this.movimientos.filter(
            movimiento =>
                movimiento.tipo === "TRANSFERENCIA"
        ).length;

        const styles =
            getComputedStyle(document.body);

        const textColor = styles
            .getPropertyValue("--text-secondary")
            .trim();

        const borderColor = styles
            .getPropertyValue("--border")
            .trim();

        this.movementsChart = new Chart(canvas, {

            type: "bar",

            data: {

                labels: [

                    "Entradas",
                    "Salidas",
                    "Transferencias"

                ],

                datasets: [{

                    label: "Operaciones",

                    data: [

                        entradas,
                        salidas,
                        transferencias

                    ],

                    backgroundColor: [

                        "#22c55e",
                        "#ef4444",
                        "#4285ff"

                    ],

                    borderRadius: 9,

                    borderSkipped: false,

                    maxBarThickness: 65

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
    // CAPACIDAD DE BODEGAS
    // ======================================

    getWarehouseStats() {

        const inventario =
            this.resumen?.stockPorBodega || [];

        return this.bodegas.map(bodega => {

            const registro = inventario.find(
                item =>
                    Number(item.bodegaId) === Number(bodega.id)
            );

            const ocupado =
                Number(registro?.stock) || 0;

            const capacidad =
                Number(bodega.capacidad) || 0;

            const porcentaje = capacidad > 0

                ? Math.round(ocupado / capacidad * 100)

                : 0;

            return {

                ...bodega,

                ocupado,

                capacidad,

                porcentaje

            };

        });

    },

    renderWarehouseCapacity() {

        const container =
            document.getElementById("warehouseCapacity");

        const bodegas = this.getWarehouseStats();

        if (bodegas.length === 0) {

            container.innerHTML = `
                <div class="empty-state">

                    <i data-lucide="warehouse"></i>

                    <p>No hay bodegas registradas.</p>

                </div>
            `;

            return;

        }

        container.innerHTML = bodegas.map(bodega => {

            let color = "success";

            if (bodega.porcentaje >= 90) {

                color = "danger";

            } else if (bodega.porcentaje >= 70) {

                color = "warning";

            }

            return `

                <div class="capacity-item">

                    <div class="capacity-header">

                        <strong>
                            ${UI.escapeHTML(bodega.nombre)}
                        </strong>

                        <span>
                            ${bodega.porcentaje}%
                        </span>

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

                    <div class="capacity-details">

                        <span>
                            ${bodega.ocupado} de
                            ${bodega.capacidad} unidades
                        </span>

                        <span>
                            ${Math.max(
                0,
                bodega.capacidad - bodega.ocupado
            )} libres
                        </span>

                    </div>

                </div>

            `;

        }).join("");

    },

    // ======================================
    // ALERTAS DE INVENTARIO
    // ======================================

    renderStockAlerts() {

        const container =
            document.getElementById("stockAlerts");

        if (this.productosBajos.length === 0) {

            container.innerHTML = `

                <div class="alert-ok">

                    <i data-lucide="shield-check"></i>

                    <h3>Todo bajo control</h3>

                    <p>
                        No hay productos con stock bajo.
                    </p>

                </div>

            `;

            return;

        }

        container.innerHTML = this.productosBajos.map(
            producto => `

                <div class="alert-item">

                    <div class="alert-icon">

                        <i data-lucide="triangle-alert"></i>

                    </div>

                    <div class="alert-content">

                        <strong>
                            ${UI.escapeHTML(producto.nombre)}
                        </strong>

                        <p>
                            Solo quedan
                            ${Number(producto.stock) || 0}
                            unidades disponibles.
                        </p>

                    </div>

                    <span class="badge badge-warning">

                        Stock bajo

                    </span>

                </div>

            `
        ).join("");

    },

    // ======================================
    // MOVIMIENTOS RECIENTES
    // ======================================

    renderRecentMovements() {

        const tbody =
            document.getElementById("recentMovementsBody");

        const recientes = [...this.movimientos]

            .sort((a, b) =>
                new Date(b.fecha) - new Date(a.fecha)
            )

            .slice(0, 5);

        if (recientes.length === 0) {

            tbody.innerHTML = `

                <tr>

                    <td colspan="5">

                        <div class="empty-state">

                            <i data-lucide="activity"></i>

                            <p>
                                No hay movimientos registrados.
                            </p>

                        </div>

                    </td>

                </tr>

            `;

            return;

        }

        tbody.innerHTML = recientes.map(movimiento => {

            const unidades = (movimiento.detalles || [])

                .reduce(
                    (total, detalle) =>
                        total + (Number(detalle.cantidad) || 0),
                    0
                );

            const classes = {

                ENTRADA: "badge-entrada",
                SALIDA: "badge-salida",
                TRANSFERENCIA: "badge-transferencia"

            };

            const badgeClass =
                classes[movimiento.tipo] || "badge-info";

            return `

                <tr>

                    <td>
                        #${UI.escapeHTML(movimiento.id)}
                    </td>

                    <td>

                        <span class="badge ${badgeClass}">

                            ${UI.escapeHTML(movimiento.tipo)}

                        </span>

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

                        <strong>
                            ${unidades}
                        </strong>

                    </td>

                </tr>

            `;

        }).join("");

    },

    // ======================================
    // NOTIFICACIONES INTELIGENTES
    // ======================================

    updateNotifications() {

        const notifications = [];

        this.productosBajos.forEach(producto => {

            notifications.push({

                title: "Stock bajo",

                message:
                    `${producto.nombre} tiene ` +
                    `${producto.stock} unidades disponibles.`

            });

        });

        this.getWarehouseStats().forEach(bodega => {

            if (bodega.porcentaje >= 90) {

                notifications.push({

                    title: "Capacidad de almacenamiento",

                    message:
                        `${bodega.nombre} tiene una ` +
                        `ocupación del ${bodega.porcentaje}%.`

                });

            }

        });

        UI.setNotifications(notifications);

    }

};

// ==========================================
// EJECUTAR CUANDO CARGUE EL DOCUMENTO
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    Dashboard.init();

});
