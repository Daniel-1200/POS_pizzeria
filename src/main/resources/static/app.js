const state = {
    theme: "light",
    currentUser: null,
    currentUserData: null,
    currentRole: null,
    productos: [],
    clientes: [],
    pedidos: [],
    usuarios: [],
    roles: [],
    carrito: []
};

const API = {
    clientes: "/api/clientes",
    productos: "/api/productos",
    pedidos: "/api/pedidos",
    usuarios: "/api/usuarios",
    roles: "/api/roles"
};

const PERMISSIONS = {
    ADMIN: {
        usuarios: ["ver", "crear", "editar", "eliminar", "cambiarPassword"],
        clientes: ["ver", "crear", "editar", "eliminar"],
        pedidos: ["ver", "crear", "editar", "eliminar"],
        productos: ["ver", "crear", "editar", "eliminar"],
        roles: ["ver", "crear", "editar", "eliminar"]
    },
    MESERO: {
        usuarios: [],
        clientes: ["ver", "crear", "editar"],
        pedidos: ["ver", "crear"],
        productos: ["ver"],
        roles: []
    },
    CAJERO: {
        usuarios: [],
        clientes: ["ver"],
        pedidos: ["ver", "crear"],
        productos: ["ver"],
        roles: []
    },
    USER: {
        usuarios: [],
        clientes: ["ver"],
        pedidos: ["ver"],
        productos: ["ver"],
        roles: []
    }
};

const PERMISSION_COLUMNS = [
    { module: "clientes", action: "ver", label: "Clientes ver" },
    { module: "clientes", action: "crear", label: "Clientes crear" },
    { module: "clientes", action: "editar", label: "Clientes editar" },
    { module: "clientes", action: "eliminar", label: "Clientes eliminar" },

    { module: "pedidos", action: "ver", label: "Pedidos ver" },
    { module: "pedidos", action: "crear", label: "Pedidos crear" },
    { module: "pedidos", action: "editar", label: "Pedidos editar" },
    { module: "pedidos", action: "eliminar", label: "Pedidos eliminar" },

    { module: "productos", action: "ver", label: "Productos ver" },
    { module: "productos", action: "crear", label: "Productos crear" },
    { module: "productos", action: "editar", label: "Productos editar" },
    { module: "productos", action: "eliminar", label: "Productos eliminar" },

    { module: "usuarios", action: "ver", label: "Usuarios ver" },
    { module: "usuarios", action: "crear", label: "Usuarios crear" },
    { module: "usuarios", action: "editar", label: "Usuarios editar" },
    { module: "usuarios", action: "eliminar", label: "Usuarios eliminar" },
    { module: "usuarios", action: "cambiarPassword", label: "Usuarios cambiar contraseña" },

    { module: "roles", action: "ver", label: "Roles ver" },
    { module: "roles", action: "crear", label: "Roles crear" },
    { module: "roles", action: "editar", label: "Roles editar" },
    { module: "roles", action: "eliminar", label: "Roles eliminar" }
];

function $(selector) {
    return document.querySelector(selector);
}

function $all(selector) {
    return document.querySelectorAll(selector);
}

function formatMoney(value) {
    const number = Number(value || 0);
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    }).format(number);
}

function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

function setTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    updateThemeButton();
}

function updateThemeButton() {
    const btn = $("[data-theme-toggle]");
    if (!btn) return;
    btn.textContent = state.theme === "dark" ? "☀️" : "🌙";
}

function initTheme() {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(prefersDark ? "dark" : "light");

    const themeBtn = $("[data-theme-toggle]");
    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            setTheme(state.theme === "dark" ? "light" : "dark");
        });
    }
}

async function parseApiResponse(response) {
    if (response.status === 204) return null;

    const text = await response.text();
    if (!text || !text.trim()) return null;

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

async function buildHttpError(method, url, response) {
    const body = await parseApiResponse(response);
    let detail = "";

    if (typeof body === "string" && body.trim()) {
        detail = body.trim();
    } else if (body && typeof body === "object") {
        detail = body.message || body.error || JSON.stringify(body);
    }

    return new Error(`Error ${method} ${url}: ${response.status}${detail ? " - " + detail : ""}`);
}

function getErrorMessage(error, fallbackMessage) {
    if (!error?.message) return fallbackMessage;

    const parts = String(error.message).split(" - ");
    if (parts.length > 1 && parts[1].trim()) {
        return parts.slice(1).join(" - ").trim();
    }

    return fallbackMessage;
}

async function getJson(url) {
    const response = await fetch(url, {
        method: "GET",
        headers: {
            "Accept": "application/json"
        }
    });

    if (!response.ok) {
        throw await buildHttpError("GET", url, response);
    }

    const data = await parseApiResponse(response);
    return data ?? [];
}

async function postJson(url, data) {
    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw await buildHttpError("POST", url, response);
    }

    return await parseApiResponse(response);
}

async function putJson(url, data) {
    const response = await fetch(url, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw await buildHttpError("PUT", url, response);
    }

    return await parseApiResponse(response);
}

async function deleteRequest(url) {
    const response = await fetch(url, {
        method: "DELETE",
        headers: {
            "Accept": "application/json"
        }
    });

    if (!response.ok) {
        throw await buildHttpError("DELETE", url, response);
    }

    return await parseApiResponse(response);
}

function getInitials(name) {
    if (!name) return "US";

    const parts = name.trim().split(" ").filter(Boolean);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();

    return (parts[0][0] + parts[1][0]).toUpperCase();
}

function normalizeRole(userData) {
    if (!userData) return "USER";

    let rawRole = "";

    if (userData.rol) {
        rawRole = String(userData.rol).trim().toUpperCase();
    } else if (userData.role) {
        rawRole = String(userData.role).trim().toUpperCase();
    } else if (Array.isArray(userData.roles) && userData.roles.length > 0) {
        const firstRole = userData.roles[0];
        rawRole = String(firstRole.nombre || firstRole.name || firstRole).trim().toUpperCase();
    }

    if (rawRole === "ADMINISTRADOR") return "ADMIN";
    if (rawRole === "ADMIN") return "ADMIN";
    if (rawRole === "MESERO") return "MESERO";
    if (rawRole === "CAJERO") return "CAJERO";
    if (rawRole === "USUARIO") return "USER";

    return "USER";
}

function normalizeRoleNameToKey(roleName) {
    const value = String(roleName || "").trim().toUpperCase();

    if (value === "ADMINISTRADOR" || value === "ADMIN") return "ADMIN";
    if (value === "MESERO") return "MESERO";
    if (value === "CAJERO") return "CAJERO";
    if (value === "USUARIO" || value === "USER") return "USER";

    return value;
}

function getRoleKey() {
    if (!state.currentRole) return "USER";

    if (state.currentRole === "ADMIN") return "ADMIN";
    if (state.currentRole === "MESERO") return "MESERO";
    if (state.currentRole === "CAJERO") return "CAJERO";

    const rawRoles = state.currentUserData?.roles || [];

    if (Array.isArray(rawRoles) && rawRoles.length > 0) {
        const roleName = String(rawRoles[0].nombre || rawRoles[0].name || rawRoles[0]).trim().toUpperCase();

        if (roleName === "ADMINISTRADOR") return "ADMIN";
        if (roleName === "MESERO") return "MESERO";
        if (roleName === "CAJERO") return "CAJERO";
    }

    return "USER";
}

function getPermissionsForRoleKey(roleKey) {
    if (!PERMISSIONS[roleKey]) {
        PERMISSIONS[roleKey] = {
            usuarios: [],
            clientes: [],
            pedidos: [],
            productos: [],
            roles: []
        };
    }

    const permissions = PERMISSIONS[roleKey];

    ["usuarios", "clientes", "pedidos", "productos", "roles"].forEach(module => {
        if (!Array.isArray(permissions[module])) {
            permissions[module] = [];
        }
    });

    return permissions;
}

function hasPermissionForRole(roleKey, module, action) {
    const permissions = getPermissionsForRoleKey(roleKey);
    return permissions[module].includes(action);
}

function setPermissionForRole(roleKey, module, action, checked) {
    const permissions = getPermissionsForRoleKey(roleKey);

    if (checked) {
        if (!permissions[module].includes(action)) {
            permissions[module].push(action);
        }
    } else {
        permissions[module] = permissions[module].filter(item => item !== action);
    }
}

function can(module, action) {
    const role = getRoleKey();
    const permissions = PERMISSIONS[role] || {};
    return (permissions[module] || []).includes(action);
}

function setCurrentUser(userData) {
    const username = userData.username || userData.nombre || "Usuario";
    const role = normalizeRole(userData);

    state.currentUser = username;
    state.currentUserData = userData;
    state.currentRole = role;

    const sidebarUsername = $("#sidebar-username");
    const sidebarRole = $("#sidebar-role");
    const sidebarAvatar = $("#sidebar-avatar");

    let roleLabel = "Usuario";
    if (Array.isArray(userData.roles) && userData.roles.length > 0) {
        roleLabel = userData.roles.map(r => r.nombre || r.name || r).join(", ");
    } else if (role === "ADMIN") {
        roleLabel = "Administrador";
    } else if (role === "MESERO") {
        roleLabel = "Mesero";
    } else if (role === "CAJERO") {
        roleLabel = "Cajero";
    }

    if (sidebarUsername) sidebarUsername.textContent = username;
    if (sidebarRole) sidebarRole.textContent = roleLabel;
    if (sidebarAvatar) sidebarAvatar.textContent = getInitials(username);
}

function clearCurrentUserUI() {
    const sidebarUsername = $("#sidebar-username");
    const sidebarRole = $("#sidebar-role");
    const sidebarAvatar = $("#sidebar-avatar");

    if (sidebarUsername) sidebarUsername.textContent = "Usuario";
    if (sidebarRole) sidebarRole.textContent = "Sin sesión";
    if (sidebarAvatar) sidebarAvatar.textContent = "US";
}

function applyPermissions() {
    const navPermissions = {
        dashboard: can("productos", "ver") || can("pedidos", "ver") || can("clientes", "ver"),
        productos: can("productos", "ver"),
        facturacion: can("pedidos", "crear"),
        clientes: can("clientes", "ver"),
        pedidos: can("pedidos", "ver"),
        usuarios: can("usuarios", "ver"),
        roles: can("roles", "ver")
    };

    $all(".nav-item").forEach(item => {
        const view = item.dataset.view;
        item.style.display = navPermissions[view] ? "" : "none";
    });

    $all(".admin-only").forEach(item => {
        const view = item.dataset.view;
        item.style.display = navPermissions[view] ? "" : "none";
    });

    $all(".admin-only-section").forEach(section => {
        if (section.id === "view-usuarios") {
            section.style.display = can("usuarios", "ver") ? "" : "none";
        } else if (section.id === "view-roles") {
            section.style.display = can("roles", "ver") ? "" : "none";
        } else {
            section.style.display = "";
        }
    });

    const currentActive = document.querySelector(".view.active");
    if (currentActive && currentActive.id === "view-usuarios" && !can("usuarios", "ver")) {
        setActiveView("dashboard");
    }

    if (currentActive && currentActive.id === "view-roles" && !can("roles", "ver")) {
        setActiveView("dashboard");
    }
}

function setActiveView(view) {
    const targetView = document.getElementById(`view-${view}`);
    if (!targetView) return;

    const blocked =
        (view === "usuarios" && !can("usuarios", "ver")) ||
        (view === "roles" && !can("roles", "ver")) ||
        (view === "clientes" && !can("clientes", "ver")) ||
        (view === "pedidos" && !can("pedidos", "ver")) ||
        (view === "productos" && !can("productos", "ver")) ||
        (view === "facturacion" && !can("pedidos", "crear"));

    if (blocked) {
        showToast("No tienes permiso para acceder a este módulo");
        return;
    }

    $all(".view").forEach(section => section.classList.remove("active"));
    $all(".nav-item").forEach(btn => btn.classList.remove("active"));

    targetView.classList.add("active");

    const activeButton = document.querySelector(`.nav-item[data-view="${view}"]`);
    if (activeButton && activeButton.style.display !== "none") {
        activeButton.classList.add("active");
    }

    const titleMap = {
        dashboard: "Dashboard",
        productos: "Productos",
        facturacion: "Facturación",
        clientes: "Clientes",
        pedidos: "Pedidos",
        usuarios: "Usuarios",
        roles: "Roles"
    };

    const pageTitle = $("#page-title");
    if (pageTitle) pageTitle.textContent = titleMap[view] || "Dashboard";

    const content = $("#main-content");
    if (content) {
        requestAnimationFrame(() => {
            content.scrollTop = 0;
        });
    }
}

function initNavigation() {
    $all(".nav-item").forEach(button => {
        button.addEventListener("click", () => {
            const view = button.dataset.view;
            if (!view) return;
            setActiveView(view);
        });
    });
}

function showApp() {
    $("#login-screen")?.classList.add("app-hidden");
    $("#app-shell")?.classList.remove("app-hidden");
}

function showLogin() {
    $("#app-shell")?.classList.add("app-hidden");
    $("#login-screen")?.classList.remove("app-hidden");
}

function clearLoginForm() {
    const form = $("#login-form");
    if (form) form.reset();
}

async function login(username, password) {
    const usuarios = await getJson(API.usuarios);

    const usuarioEncontrado = usuarios.find(usuario =>
        usuario.username === username &&
        usuario.password === password &&
        usuario.activo === true
    );

    if (!usuarioEncontrado) {
        throw new Error("Credenciales inválidas");
    }

    return {
        ...usuarioEncontrado,
        rol: normalizeRole(usuarioEncontrado)
    };
}

function abrirModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add("open");
}

function cerrarModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove("open");
}

function cerrarTodosLosModales() {
    $all(".modal").forEach(modal => modal.classList.remove("open"));
}

function limpiarFactura() {
    state.carrito = [];
    renderCarrito();
}

function agregarAlPedido(idProducto) {
    if (!can("pedidos", "crear")) {
        showToast("No autorizado para agregar productos al pedido");
        return;
    }

    const producto = state.productos.find(p => Number(p.id) === Number(idProducto));
    if (!producto) return;

    const existente = state.carrito.find(item => Number(item.id) === Number(idProducto));

    if (existente) {
        existente.cantidad += 1;
    } else {
        state.carrito.push({
            ...producto,
            cantidad: 1
        });
    }

    renderCarrito();
    showToast(`${producto.nombre} agregado al pedido`);
}

function renderCarrito() {
    const container = $("#pedido-actual");
    if (!container) return;

    if (!state.carrito.length) {
        container.innerHTML = `<div class="empty-state">Aún no has agregado productos.</div>`;
    } else {
        container.innerHTML = state.carrito.map(item => `
            <div class="order-item">
                <div>
                    <strong>${item.nombre}</strong>
                    <div>${item.cantidad} x ${formatMoney(item.precio)}</div>
                </div>
                <strong>${formatMoney(Number(item.precio) * item.cantidad)}</strong>
            </div>
        `).join("");
    }

    const subtotal = state.carrito.reduce((acc, item) => acc + Number(item.precio) * item.cantidad, 0);
    const iva = subtotal * 0.19;
    const total = subtotal + iva;

    const subtotalEl = $("#subtotal");
    const ivaEl = $("#iva");
    const totalEl = $("#total");

    if (subtotalEl) subtotalEl.textContent = formatMoney(subtotal);
    if (ivaEl) ivaEl.textContent = formatMoney(iva);
    if (totalEl) totalEl.textContent = formatMoney(total);
}

async function simularCobro() {
    if (!can("pedidos", "crear")) {
        showToast("No autorizado para cobrar pedidos");
        return;
    }

    if (!state.carrito.length) {
        showToast("Agrega productos antes de cobrar");
        return;
    }

    const clienteId = $("#factura-cliente-id")?.value;
    const clienteNombre = $("#factura-cliente-buscar")?.value.trim();

    let clienteEncontrado = null;

    if (clienteId) {
        clienteEncontrado = state.clientes.find(c => Number(c.id) === Number(clienteId));
    } else if (clienteNombre) {
        clienteEncontrado = state.clientes.find(c =>
            String(c.nombre ?? "").trim().toLowerCase() === clienteNombre.toLowerCase()
        );
    }

    const subtotal = state.carrito.reduce((acc, item) => acc + Number(item.precio) * item.cantidad, 0);
    const iva = subtotal * 0.19;
    const total = subtotal + iva;

    const payloadPedido = {
        fecha: new Date().toISOString().slice(0, 19),
        total: total,
        cliente: clienteEncontrado ? { id: clienteEncontrado.id } : null
    };

    try {
        await postJson(API.pedidos, payloadPedido);
        showToast("Pedido registrado correctamente");
        limpiarFactura();

        if ($("#factura-cliente-buscar")) $("#factura-cliente-buscar").value = "";
        if ($("#factura-cliente-id")) $("#factura-cliente-id").value = "";
        if ($("#factura-cliente-resultados")) {
            $("#factura-cliente-resultados").innerHTML = "";
            $("#factura-cliente-resultados").classList.remove("show");
        }
        if ($("#factura-mesa")) $("#factura-mesa").value = "";

        await cargarPedidos();
        renderKPIs();
    } catch (error) {
        console.error(error);
        showToast("Error al registrar el pedido");
    }
}

function renderKPIs() {
    const clientes = $("#kpi-clientes");
    const productos = $("#kpi-productos");
    const pedidos = $("#kpi-pedidos");
    const usuarios = $("#kpi-usuarios");

    if (clientes) clientes.textContent = can("clientes", "ver") ? state.clientes.length : "-";
    if (productos) productos.textContent = can("productos", "ver") ? state.productos.length : "-";
    if (pedidos) pedidos.textContent = can("pedidos", "ver") ? state.pedidos.length : "-";
    if (usuarios) usuarios.textContent = can("usuarios", "ver") ? state.usuarios.length : "-";
}

function formatRoleLabel(usuario) {
    if (Array.isArray(usuario.roles)) {
        return usuario.roles.map(rol => rol.nombre || rol.name || rol).join(", ");
    }
    return usuario.rol || usuario.role || "Sin rol";
}

function fillRoleSelect(selectId, selectedRoleId = "") {
    const select = $(selectId);
    if (!select) return;

    select.innerHTML = `<option value="">Selecciona un rol</option>` + state.roles.map(rol => `
        <option value="${rol.id}" ${String(selectedRoleId) === String(rol.id) ? "selected" : ""}>
            ${rol.nombre ?? rol.name ?? ""}
        </option>
    `).join("");
}

function normalizeDateTimeLocal(value) {
    if (!value) return "";
    const date = String(value).replace(" ", "T");
    return date.length >= 16 ? date.slice(0, 16) : date;
}

function renderTablaClientes() {
    const container = $("#tabla-clientes");
    if (!container) return;

    if (!can("clientes", "ver")) {
        container.innerHTML = `<div class="empty-state">No autorizado.</div>`;
        return;
    }

    if (!state.clientes.length) {
        container.innerHTML = `<div class="empty-state">No hay clientes registrados.</div>`;
        return;
    }

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Teléfono</th>
                    <th>Dirección</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                ${state.clientes.map(cliente => `
                    <tr>
                        <td>${cliente.id ?? ""}</td>
                        <td>${cliente.nombre ?? ""}</td>
                        <td>${cliente.telefono ?? ""}</td>
                        <td>${cliente.direccion ?? ""}</td>
                        <td>
                            ${can("clientes", "editar") ? `<button type="button" class="ghost-btn" onclick="editarCliente(${cliente.id})">Editar</button>` : ""}
                            ${can("clientes", "eliminar") ? `<button type="button" class="ghost-btn danger-btn" onclick="eliminarCliente(${cliente.id})">Eliminar</button>` : ""}
                        </td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;
}

function renderProductos() {
    const productosGrid = $("#productos-grid");
    const facturacionGrid = $("#facturacion-productos");

    if (!productosGrid || !facturacionGrid) return;

    if (!can("productos", "ver")) {
        productosGrid.innerHTML = `<div class="empty-state">No autorizado.</div>`;
        facturacionGrid.innerHTML = `<div class="empty-state">No autorizado.</div>`;
        return;
    }

    if (!state.productos.length) {
        const empty = `<div class="empty-state">No hay productos disponibles.</div>`;
        productosGrid.innerHTML = empty;
        facturacionGrid.innerHTML = empty;
        return;
    }

    productosGrid.innerHTML = state.productos.map(producto => `
        <article class="product-card">
            <div class="product-top">
                <div class="product-icon">🍕</div>
            </div>
            <h4>${producto.nombre ?? ""}</h4>
            <p>${producto.descripcion ?? "Sin descripción"}</p>
            <div class="price-row">
                <span class="price">${formatMoney(producto.precio)}</span>
                <div class="action-row">
                    ${can("pedidos", "crear")
        ? `<button type="button" class="primary-btn" onclick="agregarAlPedido(${producto.id})">Agregar</button>`
        : ""}
                    ${can("productos", "editar")
        ? `<button type="button" class="ghost-btn" onclick="editarProducto(${producto.id})">Editar</button>`
        : ""}
                    ${can("productos", "eliminar")
        ? `<button type="button" class="ghost-btn danger-btn" onclick="eliminarProducto(${producto.id})">Eliminar</button>`
        : ""}
                </div>
            </div>
        </article>
    `).join("");

    facturacionGrid.innerHTML = state.productos.map(producto => `
        <article class="billing-card">
            <h4>${producto.nombre ?? ""}</h4>
            <p>${producto.descripcion ?? "Producto disponible"}</p>
            <div class="price-row">
                <span class="price">${formatMoney(producto.precio)}</span>
                ${can("pedidos", "crear")
        ? `<button type="button" class="primary-btn" onclick="agregarAlPedido(${producto.id})">+ Agregar</button>`
        : ""}
            </div>
        </article>
    `).join("");
}

function renderPedidos() {
    const tabla = $("#tabla-pedidos");
    const dashboard = $("#dashboard-pedidos");

    if (!tabla || !dashboard) return;

    if (!can("pedidos", "ver")) {
        tabla.innerHTML = `<div class="empty-state">No autorizado.</div>`;
        dashboard.innerHTML = `<div class="empty-state">No autorizado.</div>`;
        return;
    }

    if (!state.pedidos.length) {
        const empty = `<div class="empty-state">No hay pedidos registrados.</div>`;
        tabla.innerHTML = empty;
        dashboard.innerHTML = empty;
        return;
    }

    tabla.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th>Total</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                ${state.pedidos.map(pedido => `
                    <tr>
                        <td>#${pedido.id ?? ""}</td>
                        <td>${pedido.fecha ? String(pedido.fecha).replace("T", " ").slice(0, 16) : ""}</td>
                        <td>${pedido.cliente?.nombre ?? pedido.clienteNombre ?? "Sin cliente"}</td>
                        <td>${formatMoney(pedido.total)}</td>
                        <td>
                            ${can("pedidos", "editar") ? `<button type="button" class="ghost-btn" onclick="editarPedido(${pedido.id})">Editar</button>` : ""}
                            ${can("pedidos", "eliminar") ? `<button type="button" class="ghost-btn danger-btn" onclick="eliminarPedido(${pedido.id})">Eliminar</button>` : ""}
                        </td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;

    dashboard.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Pedido</th>
                    <th>Cliente</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                ${state.pedidos.slice(0, 5).map(pedido => `
                    <tr>
                        <td>#${pedido.id ?? ""}</td>
                        <td>${pedido.cliente?.nombre ?? pedido.clienteNombre ?? "Sin cliente"}</td>
                        <td>${formatMoney(pedido.total)}</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;
}

function renderUsuarios() {
    const tabla = $("#tabla-usuarios");
    const dashboard = $("#dashboard-usuarios");

    if (!tabla || !dashboard) return;

    if (!can("usuarios", "ver")) {
        tabla.innerHTML = `<div class="empty-state">No autorizado.</div>`;
        dashboard.innerHTML = "";
        return;
    }

    if (!state.usuarios.length) {
        const empty = `<div class="empty-state">No hay usuarios registrados.</div>`;
        tabla.innerHTML = empty;
        dashboard.innerHTML = empty;
        return;
    }

    tabla.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Usuario</th>
                    <th>Activo</th>
                    <th>Rol</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                ${state.usuarios.map(usuario => `
                    <tr>
                        <td>${usuario.id ?? ""}</td>
                        <td>${usuario.username ?? usuario.nombre ?? ""}</td>
                        <td>${usuario.activo ? "Sí" : "No"}</td>
                        <td>${formatRoleLabel(usuario)}</td>
                        <td>
                            ${can("usuarios", "editar") ? `<button type="button" class="ghost-btn" onclick="editarUsuario(${usuario.id})">Editar</button>` : ""}
                            ${can("usuarios", "cambiarPassword") ? `<button type="button" class="ghost-btn" onclick="abrirModalPassword(${usuario.id})">Clave</button>` : ""}
                            ${can("usuarios", "eliminar") ? `<button type="button" class="ghost-btn danger-btn" onclick="eliminarUsuario(${usuario.id})">Eliminar</button>` : ""}
                        </td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;

    dashboard.innerHTML = state.usuarios.slice(0, 5).map(usuario => `
        <div class="user-row">
            <strong>${usuario.username ?? usuario.nombre ?? ""}</strong>
            <div>${formatRoleLabel(usuario)}</div>
        </div>
    `).join("");
}

function buildPermissionCheckbox(rol, module, action, label) {
    const roleName = rol.nombre ?? rol.name ?? "";
    const roleKey = normalizeRoleNameToKey(roleName);
    const checked = hasPermissionForRole(roleKey, module, action) ? "checked" : "";
    const disabled = !can("roles", "editar") ? "disabled" : "";

    return `
        <label class="permission-check" title="${label}">
            <input
                type="checkbox"
                class="role-permission-checkbox"
                data-role-id="${rol.id ?? ""}"
                data-role-key="${roleKey}"
                data-module="${module}"
                data-action="${action}"
                aria-label="${label} para ${roleName}"
                ${checked}
                ${disabled}
            >
        </label>
    `;
}

function attachRolePermissionEvents() {
    $all(".role-permission-checkbox").forEach(checkbox => {
        checkbox.addEventListener("change", async (event) => {
            if (!can("roles", "editar")) {
                event.target.checked = !event.target.checked;
                showToast("No autorizado");
                return;
            }

            const roleId = event.target.dataset.roleId;
            const roleKey = event.target.dataset.roleKey;
            const module = event.target.dataset.module;
            const action = event.target.dataset.action;
            const checked = event.target.checked;

            setPermissionForRole(roleKey, module, action, checked);

            applyPermissions();
            renderKPIs();
            renderProductos();
            renderPedidos();
            renderTablaClientes();
            renderUsuarios();

            if (String(roleId) === String(state.currentUserData?.roles?.[0]?.id)) {
                const currentUser = state.currentUserData;
                if (currentUser) {
                    currentUser.rol = roleKey;
                    state.currentRole = normalizeRole({ rol: roleKey });
                }
            }

            showToast("Permiso actualizado");
        });
    });
}

function renderRoles() {
    const tabla = $("#tabla-roles");
    const lite = $("#tabla-roles-lite");

    if (!tabla || !lite) return;

    if (!can("roles", "ver")) {
        tabla.innerHTML = `<div class="empty-state">No autorizado.</div>`;
        lite.innerHTML = "";
        return;
    }

    if (!state.roles.length) {
        const empty = `<div class="empty-state">No hay roles registrados.</div>`;
        tabla.innerHTML = empty;
        lite.innerHTML = empty;
        return;
    }

    tabla.innerHTML = `
        <table class="roles-permissions-table">
            <thead>
                <tr>
                    <th rowspan="2">ID</th>
                    <th rowspan="2">Nombre</th>
                    <th colspan="4">Clientes</th>
                    <th colspan="4">Pedidos</th>
                    <th colspan="4">Productos</th>
                    <th colspan="5">Usuarios</th>
                    <th colspan="4">Roles</th>
                    <th rowspan="2">Acciones</th>
                </tr>
                <tr>
                    <th>Ver</th>
                    <th>Crear</th>
                    <th>Editar</th>
                    <th>Eliminar</th>

                    <th>Ver</th>
                    <th>Crear</th>
                    <th>Editar</th>
                    <th>Eliminar</th>

                    <th>Ver</th>
                    <th>Crear</th>
                    <th>Editar</th>
                    <th>Eliminar</th>

                    <th>Ver</th>
                    <th>Crear</th>
                    <th>Editar</th>
                    <th>Eliminar</th>
                    <th>Clave</th>

                    <th>Ver</th>
                    <th>Crear</th>
                    <th>Editar</th>
                    <th>Eliminar</th>
                </tr>
            </thead>
            <tbody>
                ${state.roles.map(rol => `
                    <tr>
                        <td>${rol.id ?? ""}</td>
                        <td>${rol.nombre ?? rol.name ?? ""}</td>

                        <td>${buildPermissionCheckbox(rol, "clientes", "ver", "Clientes ver")}</td>
                        <td>${buildPermissionCheckbox(rol, "clientes", "crear", "Clientes crear")}</td>
                        <td>${buildPermissionCheckbox(rol, "clientes", "editar", "Clientes editar")}</td>
                        <td>${buildPermissionCheckbox(rol, "clientes", "eliminar", "Clientes eliminar")}</td>

                        <td>${buildPermissionCheckbox(rol, "pedidos", "ver", "Pedidos ver")}</td>
                        <td>${buildPermissionCheckbox(rol, "pedidos", "crear", "Pedidos crear")}</td>
                        <td>${buildPermissionCheckbox(rol, "pedidos", "editar", "Pedidos editar")}</td>
                        <td>${buildPermissionCheckbox(rol, "pedidos", "eliminar", "Pedidos eliminar")}</td>

                        <td>${buildPermissionCheckbox(rol, "productos", "ver", "Productos ver")}</td>
                        <td>${buildPermissionCheckbox(rol, "productos", "crear", "Productos crear")}</td>
                        <td>${buildPermissionCheckbox(rol, "productos", "editar", "Productos editar")}</td>
                        <td>${buildPermissionCheckbox(rol, "productos", "eliminar", "Productos eliminar")}</td>

                        <td>${buildPermissionCheckbox(rol, "usuarios", "ver", "Usuarios ver")}</td>
                        <td>${buildPermissionCheckbox(rol, "usuarios", "crear", "Usuarios crear")}</td>
                        <td>${buildPermissionCheckbox(rol, "usuarios", "editar", "Usuarios editar")}</td>
                        <td>${buildPermissionCheckbox(rol, "usuarios", "eliminar", "Usuarios eliminar")}</td>
                        <td>${buildPermissionCheckbox(rol, "usuarios", "cambiarPassword", "Usuarios cambiar contraseña")}</td>

                        <td>${buildPermissionCheckbox(rol, "roles", "ver", "Roles ver")}</td>
                        <td>${buildPermissionCheckbox(rol, "roles", "crear", "Roles crear")}</td>
                        <td>${buildPermissionCheckbox(rol, "roles", "editar", "Roles editar")}</td>
                        <td>${buildPermissionCheckbox(rol, "roles", "eliminar", "Roles eliminar")}</td>

                        <td>
                            ${can("roles", "editar") ? `<button type="button" class="ghost-btn" onclick="editarRol(${rol.id})">Editar</button>` : ""}
                            ${can("roles", "eliminar") ? `<button type="button" class="ghost-btn danger-btn" onclick="eliminarRol(${rol.id})">Eliminar</button>` : ""}
                        </td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;

    lite.innerHTML = state.roles.map(rol => `
        <div class="role-row">
            <strong>${rol.nombre ?? rol.name ?? ""}</strong>
        </div>
    `).join("");

    attachRolePermissionEvents();
}

async function cargarClientes() {
    if (!can("clientes", "ver")) {
        state.clientes = [];
        renderTablaClientes();
        renderKPIs();
        return;
    }

    state.clientes = await getJson(API.clientes);
    renderTablaClientes();
    renderKPIs();
}

async function cargarProductos() {
    if (!can("productos", "ver")) {
        state.productos = [];
        renderProductos();
        renderKPIs();
        return;
    }

    state.productos = await getJson(API.productos);
    renderProductos();
    renderKPIs();
}

async function cargarPedidos() {
    if (!can("pedidos", "ver")) {
        state.pedidos = [];
        renderPedidos();
        renderKPIs();
        return;
    }

    state.pedidos = await getJson(API.pedidos);
    renderPedidos();
    renderKPIs();
}

async function cargarUsuarios() {
    if (!can("usuarios", "ver")) {
        state.usuarios = [];
        renderUsuarios();
        renderKPIs();
        return;
    }

    state.usuarios = await getJson(API.usuarios);
    renderUsuarios();
    renderKPIs();
}

async function cargarRoles() {
    if (!can("roles", "ver")) {
        state.roles = [];
        renderRoles();
        return;
    }

    state.roles = await getJson(API.roles);
    renderRoles();
}

async function cargarDatosIniciales() {
    const requests = [];

    if (can("clientes", "ver")) requests.push(cargarClientes());
    if (can("productos", "ver")) requests.push(cargarProductos());
    if (can("pedidos", "ver")) requests.push(cargarPedidos());
    if (can("usuarios", "ver")) requests.push(cargarUsuarios());
    if (can("roles", "ver")) requests.push(cargarRoles());

    await Promise.all(requests);
}

function resetAppState() {
    state.currentUser = null;
    state.currentRole = null;
    state.currentUserData = null;
    state.clientes = [];
    state.productos = [];
    state.pedidos = [];
    state.usuarios = [];
    state.roles = [];
    state.carrito = [];
}

function limpiarPantallas() {
    const containers = [
        "#dashboard-pedidos",
        "#dashboard-usuarios",
        "#productos-grid",
        "#facturacion-productos",
        "#tabla-clientes",
        "#tabla-pedidos",
        "#tabla-usuarios",
        "#tabla-roles",
        "#tabla-roles-lite"
    ];

    containers.forEach(selector => {
        const el = $(selector);
        if (el) el.innerHTML = "";
    });

    renderCarrito();
    renderKPIs();
}

function resetNavigationState() {
    $all(".view").forEach(section => section.classList.remove("active"));
    $all(".nav-item").forEach(btn => {
        btn.classList.remove("active");
        btn.style.display = "";
    });

    $all(".admin-only").forEach(item => {
        item.style.display = "";
    });

    $all(".admin-only-section").forEach(section => {
        section.style.display = "";
    });

    const pageTitle = $("#page-title");
    if (pageTitle) pageTitle.textContent = "Dashboard";

    const content = $("#main-content");
    if (content) content.scrollTop = 0;
}

function cerrarSesion() {
    cerrarTodosLosModales();
    resetAppState();
    limpiarPantallas();
    resetNavigationState();
    clearCurrentUserUI();
    clearLoginForm();
    showLogin();
    showToast("Sesión cerrada correctamente");
}

function initLogout() {
    const logoutBtn = $("#logout-btn");
    if (!logoutBtn) return;

    logoutBtn.addEventListener("click", () => {
        cerrarSesion();
    });
}

function initLogin() {
    const form = $("#login-form");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const username = $("#login-username")?.value.trim();
        const password = $("#login-password")?.value;

        if (!username || !password) {
            showToast("Debes ingresar usuario y contraseña");
            return;
        }

        try {
            const userData = await login(username, password);

            setCurrentUser(userData);
            applyPermissions();
            showApp();

            requestAnimationFrame(async () => {
                setActiveView("dashboard");
                renderCarrito();
                await cargarDatosIniciales();
                showToast(`Bienvenido, ${state.currentUser}`);
            });

            form.reset();
        } catch (error) {
            console.error(error);
            showToast("Usuario o contraseña incorrectos");
        }
    });
}

function buildUsuarioPayload(baseUsuario, username, roleId, activo, keepPassword = true) {
    const payload = {
        ...baseUsuario,
        username,
        activo
    };

    if (roleId) {
        payload.roles = [{ id: Number(roleId) }];
    }

    if (!keepPassword) {
        delete payload.password;
    }

    return payload;
}

function initForms() {
    const formCliente = $("#form-cliente");
    if (formCliente) {
        formCliente.addEventListener("submit", async function (e) {
            e.preventDefault();

            if (!can("clientes", "crear")) {
                showToast("No autorizado");
                return;
            }

            try {
                await postJson(API.clientes, {
                    nombre: $("#cliente-nombre")?.value || "",
                    telefono: $("#cliente-telefono")?.value || "",
                    direccion: $("#cliente-direccion")?.value || ""
                });

                this.reset();
                cerrarModal("modal-cliente");
                await cargarClientes();
                showToast("Cliente guardado correctamente");
            } catch (error) {
                console.error(error);
                showToast(getErrorMessage(error, "Error al guardar cliente"));
            }
        });
    }

    const formEditarCliente = $("#form-editar-cliente");
    if (formEditarCliente) {
        formEditarCliente.addEventListener("submit", async function (e) {
            e.preventDefault();

            if (!can("clientes", "editar")) {
                showToast("No autorizado");
                return;
            }

            const id = $("#editar-cliente-id")?.value;

            try {
                await putJson(`${API.clientes}/${id}`, {
                    id: Number(id),
                    nombre: $("#editar-cliente-nombre")?.value || "",
                    telefono: $("#editar-cliente-telefono")?.value || "",
                    direccion: $("#editar-cliente-direccion")?.value || ""
                });

                cerrarModal("modal-editar-cliente");
                await cargarClientes();
                renderKPIs();
                showToast("Cliente actualizado correctamente");
            } catch (error) {
                console.error(error);
                showToast(getErrorMessage(error, "Error al actualizar cliente"));
            }
        });
    }

    const formProducto = $("#form-producto");
    if (formProducto) {
        formProducto.addEventListener("submit", async function (e) {
            e.preventDefault();

            if (!can("productos", "crear")) {
                showToast("No autorizado");
                return;
            }

            try {
                await postJson(API.productos, {
                    nombre: $("#producto-nombre")?.value || "",
                    descripcion: $("#producto-descripcion")?.value || "",
                    precio: parseFloat($("#producto-precio")?.value || "0")
                });

                this.reset();
                cerrarModal("modal-producto");
                await cargarProductos();
                renderKPIs();
                showToast("Producto guardado correctamente");
            } catch (error) {
                console.error(error);
                showToast(getErrorMessage(error, "Error al guardar producto"));
            }
        });
    }

    const formEditarProducto = $("#form-editar-producto");
    if (formEditarProducto) {
        formEditarProducto.addEventListener("submit", async function (e) {
            e.preventDefault();

            if (!can("productos", "editar")) {
                showToast("No autorizado");
                return;
            }

            const id = $("#editar-producto-id")?.value;

            try {
                await putJson(`${API.productos}/${id}`, {
                    id: Number(id),
                    nombre: $("#editar-producto-nombre")?.value || "",
                    descripcion: $("#editar-producto-descripcion")?.value || "",
                    precio: parseFloat($("#editar-producto-precio")?.value || "0")
                });

                cerrarModal("modal-editar-producto");
                await cargarProductos();
                renderKPIs();
                showToast("Producto actualizado correctamente");
            } catch (error) {
                console.error(error);
                showToast(getErrorMessage(error, "Error al actualizar producto"));
            }
        });
    }

    const formRol = $("#form-rol");
    if (formRol) {
        formRol.addEventListener("submit", async function (e) {
            e.preventDefault();

            if (!can("roles", "crear")) {
                showToast("No autorizado");
                return;
            }

            try {
                await postJson(API.roles, {
                    nombre: $("#rol-nombre")?.value || ""
                });

                this.reset();
                cerrarModal("modal-rol");
                await cargarRoles();
                await cargarUsuarios();
                showToast("Rol guardado correctamente");
            } catch (error) {
                console.error(error);
                showToast(getErrorMessage(error, "Error al guardar rol"));
            }
        });
    }

    const formEditarRol = $("#form-editar-rol");
    if (formEditarRol) {
        formEditarRol.addEventListener("submit", async function (e) {
            e.preventDefault();

            if (!can("roles", "editar")) {
                showToast("No autorizado");
                return;
            }

            const id = $("#editar-rol-id")?.value;
            const nombreNuevo = $("#editar-rol-nombre")?.value || "";
            const rolAnterior = state.roles.find(r => Number(r.id) === Number(id));
            const oldRoleKey = normalizeRoleNameToKey(rolAnterior?.nombre ?? rolAnterior?.name ?? "");
            const newRoleKey = normalizeRoleNameToKey(nombreNuevo);

            try {
                await putJson(`${API.roles}/${id}`, {
                    id: Number(id),
                    nombre: nombreNuevo
                });

                if (oldRoleKey !== newRoleKey && PERMISSIONS[oldRoleKey]) {
                    PERMISSIONS[newRoleKey] = {
                        usuarios: [...(PERMISSIONS[oldRoleKey].usuarios || [])],
                        clientes: [...(PERMISSIONS[oldRoleKey].clientes || [])],
                        pedidos: [...(PERMISSIONS[oldRoleKey].pedidos || [])],
                        productos: [...(PERMISSIONS[oldRoleKey].productos || [])],
                        roles: [...(PERMISSIONS[oldRoleKey].roles || [])]
                    };
                } else {
                    getPermissionsForRoleKey(newRoleKey);
                }

                cerrarModal("modal-editar-rol");
                await cargarRoles();
                await cargarUsuarios();
                applyPermissions();
                renderKPIs();
                showToast("Rol actualizado correctamente");
            } catch (error) {
                console.error(error);
                showToast(getErrorMessage(error, "Error al actualizar rol"));
            }
        });
    }

    const formEditarPedido = $("#form-editar-pedido");
    if (formEditarPedido) {
        formEditarPedido.addEventListener("submit", async function (e) {
            e.preventDefault();

            if (!can("pedidos", "editar")) {
                showToast("No autorizado");
                return;
            }

            const id = $("#editar-pedido-id")?.value;
            const pedidoBase = state.pedidos.find(p => Number(p.id) === Number(id));

            if (!pedidoBase) {
                showToast("Pedido no encontrado");
                return;
            }

            const nombreCliente = $("#editar-pedido-cliente")?.value.trim();
            let clienteEncontrado = null;

            if (nombreCliente) {
                clienteEncontrado = state.clientes.find(c =>
                    String(c.nombre || "").trim().toLowerCase() === nombreCliente.toLowerCase()
                );
            }

            try {
                await putJson(`${API.pedidos}/${id}`, {
                    id: Number(id),
                    fecha: $("#editar-pedido-fecha")?.value || pedidoBase.fecha,
                    total: parseFloat($("#editar-pedido-total")?.value || pedidoBase.total || "0"),
                    cliente: clienteEncontrado ? { id: clienteEncontrado.id } : null
                });

                cerrarModal("modal-editar-pedido");
                await cargarPedidos();
                renderKPIs();
                showToast("Pedido actualizado correctamente");
            } catch (error) {
                console.error(error);
                showToast(getErrorMessage(error, "Error al actualizar pedido"));
            }
        });
    }

    const formEditarUsuario = $("#form-editar-usuario");
    if (formEditarUsuario) {
        formEditarUsuario.addEventListener("submit", async function (e) {
            e.preventDefault();

            if (!can("usuarios", "editar")) {
                showToast("No autorizado");
                return;
            }

            const id = $("#editar-usuario-id")?.value;
            const roleId = $("#editar-usuario-rol")?.value;
            const activo = $("#editar-usuario-activo")?.value === "true";
            const username = $("#editar-usuario-username")?.value?.trim();

            try {
                await putJson(`${API.usuarios}/${id}`, {
                    username: username,
                    activo: activo,
                    roles: roleId ? [{ id: Number(roleId) }] : []
                });

                cerrarModal("modal-editar-usuario");
                await cargarUsuarios();
                renderKPIs();
                showToast("Usuario actualizado correctamente");
            } catch (error) {
                console.error(error);
                showToast(getErrorMessage(error, "Error al actualizar usuario"));
            }
        });
    }

    const formPasswordUsuario = $("#form-password-usuario");
    if (formPasswordUsuario) {
        formPasswordUsuario.addEventListener("submit", async function (e) {
            e.preventDefault();

            if (!can("usuarios", "cambiarPassword")) {
                showToast("No autorizado");
                return;
            }

            const id = $("#password-usuario-id")?.value;
            const nueva = $("#password-usuario-nueva")?.value || "";
            const confirmar = $("#password-usuario-confirmar")?.value || "";

            if (!nueva || !confirmar) {
                showToast("Debes completar ambas contraseñas");
                return;
            }

            if (nueva !== confirmar) {
                showToast("Las contraseñas no coinciden");
                return;
            }

            try {
                await putJson(`${API.usuarios}/${id}/password`, {
                    password: nueva
                });

                this.reset();
                cerrarModal("modal-password-usuario");
                await cargarUsuarios();
                showToast("Contraseña actualizada correctamente");
            } catch (error) {
                console.error(error);

                try {
                    const usuarioBase = state.usuarios.find(u => Number(u.id) === Number(id));
                    if (!usuarioBase) throw error;

                    const roleId = Array.isArray(usuarioBase.roles) && usuarioBase.roles.length > 0
                        ? (usuarioBase.roles[0].id ?? "")
                        : "";

                    await putJson(`${API.usuarios}/${id}`, {
                        ...buildUsuarioPayload(
                            usuarioBase,
                            usuarioBase.username || "",
                            roleId,
                            !!usuarioBase.activo,
                            true
                        ),
                        password: nueva
                    });

                    this.reset();
                    cerrarModal("modal-password-usuario");
                    await cargarUsuarios();
                    showToast("Contraseña actualizada correctamente");
                } catch (fallbackError) {
                    console.error(fallbackError);
                    showToast(getErrorMessage(fallbackError, "Error al actualizar contraseña"));
                }
            }
        });
    }
}

function initModalCloseEvents() {
    $all(".modal").forEach(modal => {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                modal.classList.remove("open");
            }
        });
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            cerrarTodosLosModales();
        }
    });
}

async function eliminarUsuario(id) {
    if (!can("usuarios", "eliminar")) {
        showToast("No autorizado");
        return;
    }

    const confirmado = confirm("¿Seguro que deseas eliminar este usuario?");
    if (!confirmado) return;

    try {
        await deleteRequest(`${API.usuarios}/${id}`);
        await cargarUsuarios();
        renderKPIs();
        showToast("Usuario eliminado correctamente");
    } catch (error) {
        console.error(error);
        showToast(getErrorMessage(error, "Error al eliminar usuario"));
    }
}

async function eliminarCliente(id) {
    if (!can("clientes", "eliminar")) {
        showToast("No autorizado");
        return;
    }

    const confirmado = confirm("¿Seguro que deseas eliminar este cliente?");
    if (!confirmado) return;

    try {
        await deleteRequest(`${API.clientes}/${id}`);
        await cargarClientes();
        await cargarPedidos();
        renderKPIs();
        showToast("Cliente eliminado correctamente");
    } catch (error) {
        console.error(error);
        showToast(getErrorMessage(error, "Error al eliminar cliente"));
    }
}

async function eliminarPedido(id) {
    if (!can("pedidos", "eliminar")) {
        showToast("No autorizado");
        return;
    }

    const confirmado = confirm("¿Seguro que deseas eliminar este pedido?");
    if (!confirmado) return;

    try {
        await deleteRequest(`${API.pedidos}/${id}`);
        await cargarPedidos();
        renderKPIs();
        showToast("Pedido eliminado correctamente");
    } catch (error) {
        console.error(error);
        showToast(getErrorMessage(error, "Error al eliminar pedido"));
    }
}

async function eliminarProducto(id) {
    if (!can("productos", "eliminar")) {
        showToast("No autorizado");
        return;
    }

    const confirmado = confirm("¿Seguro que deseas eliminar este producto?");
    if (!confirmado) return;

    try {
        await deleteRequest(`${API.productos}/${id}`);
        await cargarProductos();
        renderKPIs();
        showToast("Producto eliminado correctamente");
    } catch (error) {
        console.error(error);
        showToast(getErrorMessage(error, "Error al eliminar producto"));
    }
}

async function eliminarRol(id) {
    if (!can("roles", "eliminar")) {
        showToast("No autorizado");
        return;
    }

    const confirmado = confirm("¿Seguro que deseas eliminar este rol?");
    if (!confirmado) return;

    try {
        await deleteRequest(`${API.roles}/${id}`);
        await cargarRoles();
        await cargarUsuarios();
        renderKPIs();
        showToast("Rol eliminado correctamente");
    } catch (error) {
        console.error(error);
        showToast(getErrorMessage(error, "Error al eliminar rol"));
    }
}

function editarCliente(id) {
    if (!can("clientes", "editar")) {
        showToast("No autorizado");
        return;
    }

    const cliente = state.clientes.find(c => Number(c.id) === Number(id));
    if (!cliente) {
        showToast("Cliente no encontrado");
        return;
    }

    $("#editar-cliente-id").value = cliente.id ?? "";
    $("#editar-cliente-nombre").value = cliente.nombre ?? "";
    $("#editar-cliente-telefono").value = cliente.telefono ?? "";
    $("#editar-cliente-direccion").value = cliente.direccion ?? "";

    abrirModal("modal-editar-cliente");
}

function editarProducto(id) {
    if (!can("productos", "editar")) {
        showToast("No autorizado");
        return;
    }

    const producto = state.productos.find(p => Number(p.id) === Number(id));
    if (!producto) {
        showToast("Producto no encontrado");
        return;
    }

    $("#editar-producto-id").value = producto.id ?? "";
    $("#editar-producto-nombre").value = producto.nombre ?? "";
    $("#editar-producto-descripcion").value = producto.descripcion ?? "";
    $("#editar-producto-precio").value = producto.precio ?? "";

    abrirModal("modal-editar-producto");
}

function editarRol(id) {
    if (!can("roles", "editar")) {
        showToast("No autorizado");
        return;
    }

    const rol = state.roles.find(r => Number(r.id) === Number(id));
    if (!rol) {
        showToast("Rol no encontrado");
        return;
    }

    $("#editar-rol-id").value = rol.id ?? "";
    $("#editar-rol-nombre").value = rol.nombre ?? rol.name ?? "";

    abrirModal("modal-editar-rol");
}

function editarPedido(id) {
    if (!can("pedidos", "editar")) {
        showToast("No autorizado");
        return;
    }

    const pedido = state.pedidos.find(p => Number(p.id) === Number(id));
    if (!pedido) {
        showToast("Pedido no encontrado");
        return;
    }

    $("#editar-pedido-id").value = pedido.id ?? "";
    $("#editar-pedido-cliente").value = pedido.cliente?.nombre ?? pedido.clienteNombre ?? "";
    $("#editar-pedido-fecha").value = normalizeDateTimeLocal(pedido.fecha ?? "");
    $("#editar-pedido-total").value = pedido.total ?? "";

    abrirModal("modal-editar-pedido");
}

async function editarUsuario(id) {
    if (!can("usuarios", "editar")) {
        showToast("No autorizado");
        return;
    }

    const usuario = state.usuarios.find(u => Number(u.id) === Number(id));
    if (!usuario) {
        showToast("Usuario no encontrado");
        return;
    }

    if (!state.roles.length && can("roles", "ver")) {
        await cargarRoles();
    }

    const selectedRoleId = Array.isArray(usuario.roles) && usuario.roles.length > 0
        ? (usuario.roles[0].id ?? "")
        : "";

    fillRoleSelect("#editar-usuario-rol", selectedRoleId);

    $("#editar-usuario-id").value = usuario.id ?? "";
    $("#editar-usuario-username").value = usuario.username ?? usuario.nombre ?? "";
    $("#editar-usuario-activo").value = String(!!usuario.activo);

    abrirModal("modal-editar-usuario");
}

function abrirModalPassword(id) {
    if (!can("usuarios", "cambiarPassword")) {
        showToast("No autorizado");
        return;
    }

    const usuario = state.usuarios.find(u => Number(u.id) === Number(id));
    if (!usuario) {
        showToast("Usuario no encontrado");
        return;
    }

    $("#password-usuario-id").value = usuario.id ?? "";
    $("#password-usuario-nueva").value = "";
    $("#password-usuario-confirmar").value = "";

    abrirModal("modal-password-usuario");
}

function renderResultadosCliente(filtrados) {
    const resultados = $("#factura-cliente-resultados");
    if (!resultados) return;

    if (!filtrados.length) {
        resultados.innerHTML = `<div class="cliente-resultado-item">No se encontraron clientes</div>`;
        resultados.classList.add("show");
        return;
    }

    resultados.innerHTML = filtrados.map(cliente => `
        <div class="cliente-resultado-item" data-id="${cliente.id}">
            <strong>${cliente.nombre ?? ""}</strong>
            <span>${cliente.telefono ?? "Sin teléfono"} - ${cliente.direccion ?? "Sin dirección"}</span>
        </div>
    `).join("");

    resultados.classList.add("show");

    $all(".cliente-resultado-item[data-id]").forEach(item => {
        item.addEventListener("click", () => {
            const id = item.dataset.id;
            const cliente = state.clientes.find(c => Number(c.id) === Number(id));
            if (!cliente) return;

            $("#factura-cliente-buscar").value = cliente.nombre ?? "";
            $("#factura-cliente-id").value = cliente.id ?? "";
            resultados.classList.remove("show");
        });
    });
}

function initClienteFacturacion() {
    const input = $("#factura-cliente-buscar");
    const hidden = $("#factura-cliente-id");
    const resultados = $("#factura-cliente-resultados");

    if (!input || !hidden || !resultados) return;

    input.addEventListener("input", () => {
        const texto = input.value.trim().toLowerCase();
        hidden.value = "";

        if (!texto) {
            resultados.innerHTML = "";
            resultados.classList.remove("show");
            return;
        }

        const filtrados = state.clientes.filter(cliente =>
            String(cliente.nombre ?? "").toLowerCase().includes(texto)
        );

        renderResultadosCliente(filtrados);
    });

    input.addEventListener("focus", () => {
        const texto = input.value.trim().toLowerCase();
        if (!texto) return;

        const filtrados = state.clientes.filter(cliente =>
            String(cliente.nombre ?? "").toLowerCase().includes(texto)
        );

        renderResultadosCliente(filtrados);
    });

    document.addEventListener("click", (e) => {
        if (!resultados.contains(e.target) && e.target !== input) {
            resultados.classList.remove("show");
        }
    });
}

function init() {
    initTheme();
    initNavigation();
    initLogin();
    initLogout();
    initForms();
    initModalCloseEvents();
    renderCarrito();
    showLogin();
    initClienteFacturacion();
}

document.addEventListener("DOMContentLoaded", init);