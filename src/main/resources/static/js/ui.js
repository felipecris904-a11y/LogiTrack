
// ==========================================
// LOGITRACK - USER INTERFACE SYSTEM
// ==========================================

const UI = {

    currentView: "resumen",

    // ======================================
    // INICIALIZAR INTERFAZ
    // ======================================

    init() {

        this.initTheme();
        this.initSidebar();
        this.initNavigation();
        this.initModal();
        this.initNotifications();
        this.initProfile();
        this.refreshIcons();

    },

    // ======================================
    // ICONOS LUCIDE
    // ======================================

    refreshIcons() {

        if (window.lucide) {

            window.lucide.createIcons();

        }

    },

    // ======================================
    // MODO OSCURO Y CLARO
    // ======================================

    initTheme() {

        const savedTheme =
            localStorage.getItem("logitrack.theme");

        this.setTheme(
            savedTheme === "light" ? "light" : "dark"
        );

        document
            .getElementById("themeButton")
            .addEventListener("click", () => {

                const currentTheme =
                    document.body.dataset.theme;

                this.setTheme(
                    currentTheme === "dark"
                        ? "light"
                        : "dark"
                );

            });

    },

    setTheme(theme) {

        document.body.dataset.theme = theme;

        localStorage.setItem(
            "logitrack.theme",
            theme
        );

        const button =
            document.getElementById("themeButton");

        button.innerHTML = theme === "dark"
            ? '<i data-lucide="sun"></i>'
            : '<i data-lucide="moon"></i>';

        button.title = theme === "dark"
            ? "Activar modo claro"
            : "Activar modo oscuro";

        this.refreshIcons();

        document.dispatchEvent(
            new CustomEvent("logitrack:theme", {
                detail: { theme }
            })
        );

    },

    // ======================================
    // MENÚ LATERAL
    // ======================================

    initSidebar() {

        const layout =
            document.querySelector(".app-layout");

        const sidebar =
            document.getElementById("sidebar");

        const menuButton =
            document.getElementById("menuButton");

        menuButton.addEventListener("click", () => {

            if (window.innerWidth <= 950) {

                layout.classList.toggle("sidebar-open");

            } else {

                layout.classList.toggle(
                    "sidebar-collapsed"
                );

            }

        });

        document.addEventListener("click", (event) => {

            if (
                layout.classList.contains("sidebar-open") &&
                !sidebar.contains(event.target) &&
                !menuButton.contains(event.target)
            ) {

                layout.classList.remove("sidebar-open");

            }

        });

        document.addEventListener("keydown", (event) => {

            if (event.key === "Escape") {

                layout.classList.remove("sidebar-open");

            }

        });

        window.addEventListener("resize", () => {

            if (window.innerWidth > 950) {

                layout.classList.remove("sidebar-open");

            }

        });

    },

    // ======================================
    // NAVEGACIÓN ENTRE MÓDULOS
    // ======================================

    initNavigation() {

        document
            .querySelectorAll("[data-view]")
            .forEach(button => {

                button.addEventListener("click", () => {

                    this.navigate(button.dataset.view);

                });

            });

        document
            .querySelectorAll("[data-go-to]")
            .forEach(button => {

                button.addEventListener("click", () => {

                    this.navigate(button.dataset.goTo);

                });

            });

    },

    navigate(viewName) {

        if (
            viewName === "auditorias" &&
            !Session.isAdmin()
        ) {

            this.toast(
                "No tienes permisos para acceder.",
                "error"
            );

            return;

        }

        const target =
            document.getElementById(`view-${viewName}`);

        if (!target) return;

        document.querySelectorAll(".view").forEach(view => {

            view.classList.remove("active");
            view.hidden = true;

        });

        target.hidden = false;
        target.classList.add("active");

        document
            .querySelectorAll(".nav-item")
            .forEach(button => {

                button.classList.toggle(
                    "active",
                    button.dataset.view === viewName
                );

            });

        const names = {

            resumen: "Resumen",
            productos: "Productos",
            bodegas: "Bodegas",
            movimientos: "Movimientos",
            reportes: "Reportes",
            auditorias: "Auditorías"

        };

        document.getElementById("currentView").textContent =
            names[viewName] || viewName;

        this.currentView = viewName;

        document
            .querySelector(".app-layout")
            .classList.remove("sidebar-open");

        window.scrollTo({
            top: 0,
            behavior: "auto"
        });

        document.dispatchEvent(
            new CustomEvent("logitrack:navigate", {
                detail: { view: viewName }
            })
        );

        this.refreshIcons();

    },

    // ======================================
    // PERFIL Y ROLES DEL USUARIO
    // ======================================

    initProfile() {

        const user = Session.getUser();

        if (!user) return;

        const name =
            user.nombre || user.username || "Usuario";

        document.getElementById("userName").textContent =
            name;

        document.getElementById("welcomeName").textContent =
            name;

        document.getElementById("userRole").textContent =
            user.rol === "ADMIN"
                ? "ADMINISTRADOR"
                : "EMPLEADO";

        document.getElementById("userAvatar").textContent =
            name.charAt(0).toUpperCase();

        document
            .querySelectorAll("[data-admin-only]")
            .forEach(element => {

                element.hidden = !Session.isAdmin();

            });

        document
            .getElementById("logoutButton")
            .addEventListener("click", () => {

                if (confirm("¿Deseas cerrar sesión?")) {

                    Session.logout();

                }

            });

        document.getElementById("currentDate").textContent =
            new Date().toLocaleDateString("es-CO", {

                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"

            });

    },

    // ======================================
    // VENTANAS MODALES
    // ======================================

    initModal() {

        const modal =
            document.getElementById("globalModal");

        document
            .getElementById("closeModalButton")
            .addEventListener("click", () => {

                this.closeModal();

            });

        modal.addEventListener("click", (event) => {

            if (event.target === modal) {

                const rect = modal.getBoundingClientRect();

                const outside =
                    event.clientX < rect.left ||
                    event.clientX > rect.right ||
                    event.clientY < rect.top ||
                    event.clientY > rect.bottom;

                if (outside) {

                    this.closeModal();

                }

            }

        });

    },

    openModal(title, content) {

        const modal =
            document.getElementById("globalModal");

        document.getElementById("modalTitle").textContent =
            title;

        // Usar HTML propio y escapar datos externos.
        document.getElementById("modalContent").innerHTML =
            content;

        if (!modal.open) {

            modal.showModal();

        }

        this.refreshIcons();

    },

    closeModal() {

        const modal =
            document.getElementById("globalModal");

        if (modal.open) {

            modal.close();

        }

    },

    // ======================================
    // NOTIFICACIONES EMERGENTES
    // ======================================

    toast(message, type = "success") {

        const container =
            document.getElementById("toastContainer");

        const toast = document.createElement("div");

        toast.className = `toast ${type}`;

        const icons = {

            success: "check-circle",
            error: "circle-x",
            warning: "triangle-alert",
            info: "info"

        };

        const icon = document.createElement("i");

        icon.setAttribute(
            "data-lucide",
            icons[type] || "info"
        );

        const text = document.createElement("span");

        text.textContent = message;

        toast.append(icon, text);

        container.appendChild(toast);

        this.refreshIcons();

        setTimeout(() => {

            toast.remove();

        }, 4000);

    },

    // ======================================
    // PANEL DE NOTIFICACIONES
    // ======================================

    initNotifications() {

        const panel =
            document.getElementById("notificationPanel");

        document
            .getElementById("notificationButton")
            .addEventListener("click", () => {

                panel.hidden = !panel.hidden;

            });

        document
            .getElementById("closeNotificationsButton")
            .addEventListener("click", () => {

                panel.hidden = true;

            });

    },

    setNotifications(notifications = []) {

        const list =
            document.getElementById("notificationsList");

        const count =
            document.getElementById("notificationCount");

        count.textContent = notifications.length;

        count.hidden = notifications.length === 0;

        list.replaceChildren();

        if (notifications.length === 0) {

            list.innerHTML = `
                <div class="empty-state">
                    <i data-lucide="bell-off"></i>
                    <h3>Todo al día</h3>
                    <p>No hay alertas pendientes.</p>
                </div>
            `;

        } else {

            notifications.forEach(notification => {

                const item = document.createElement("div");

                item.className = "notification-item";

                const title = document.createElement("strong");
                title.textContent = notification.title;

                const description = document.createElement("p");
                description.textContent = notification.message;

                item.append(title, description);

                list.appendChild(item);

            });

        }

        this.refreshIcons();

    },

    // ======================================
    // INDICADOR DE CARGA
    // ======================================

    showLoading() {

        document.getElementById("loadingOverlay").hidden =
            false;

    },

    hideLoading() {

        document.getElementById("loadingOverlay").hidden =
            true;

    },

    // ======================================
    // ESTADO DE CONEXIÓN
    // ======================================

    setConnection(online) {

        const status =
            document.getElementById("connectionStatus");

        const container =
            document.querySelector(".sidebar-status");

        container.classList.toggle("online", online);

        container.classList.toggle("offline", !online);

        status.textContent = online
            ? "Sistema conectado"
            : "Sin conexión";

    },

    // ======================================
    // FORMATO DE MONEDA COLOMBIANA
    // ======================================

    formatMoney(value) {

        return new Intl.NumberFormat("es-CO", {

            style: "currency",
            currency: "COP",
            maximumFractionDigits: 0

        }).format(Number(value) || 0);

    },

    // ======================================
    // FORMATO DE FECHAS
    // ======================================

    formatDate(value) {

        if (!value) return "—";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return "—";

        return date.toLocaleString("es-CO", {

            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"

        });

    },

    // ======================================
    // PROTEGER TEXTO AL GENERAR HTML
    // ======================================

    escapeHTML(value) {

        const div = document.createElement("div");

        div.textContent = String(value ?? "");

        return div.innerHTML
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");

    },

    // ======================================
    // ANIMACIÓN DE CONTADORES
    // ======================================

    animateNumber(elementId, target) {

        const element =
            document.getElementById(elementId);

        if (!element) return;

        const end = Number(target) || 0;

        if (window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches) {

            element.textContent = end.toLocaleString("es-CO");

            return;

        }

        const duration = 800;
        const start = performance.now();

        function animate(now) {

            const progress = Math.min(
                (now - start) / duration,
                1
            );

            const ease = 1 - Math.pow(1 - progress, 3);

            const value = Math.round(end * ease);

            element.textContent =
                value.toLocaleString("es-CO");

            if (progress < 1) {

                requestAnimationFrame(animate);

            }

        }

        requestAnimationFrame(animate);

    }

};
