import { api, UserSession } from './services/api';

// Estado global de la aplicación
let activeTab = 'dashboard';
let currentUser: UserSession | null = null;

// Inicialización de la aplicación
async function initApp() {
  const appContainer = document.getElementById('app');
  if (!appContainer) return;

  currentUser = api.getCurrentUser();

  if (!currentUser) {
    renderLogin(appContainer);
  } else {
    renderMainLayout(appContainer);
  }
}

// ----------------------------------------------------
// 1. VISTA DE LOGIN
// ----------------------------------------------------
function renderLogin(container: HTMLElement) {
  container.innerHTML = `
    <div style="min-height: 100vh; display: flex; flex-direction: column; justify-content: center; padding: 2rem; background: linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%);">
      <div style="text-align: center; margin-bottom: 2.5rem;">
        <div style="width: 72px; height: 72px; background: var(--brand-gradient); border-radius: 20px; margin: 0 auto 1.25rem; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-glow);">
          <i class="fa-solid fa-laptop-medical" style="font-size: 2rem; color: #FFFFFF;"></i>
        </div>
        <h1 style="font-size: 2.2rem; font-weight: 800; color: var(--brand-primary); letter-spacing: -0.03em;">GESTIX</h1>
        <p style="font-size: 0.95rem; color: var(--text-muted); margin-top: 0.25rem;">Control y Administración de Talleres</p>
      </div>

      <div class="glow-card" style="box-shadow: var(--shadow-glow); border-radius: 20px; padding: 2rem;">
        <h2 style="font-size: 1.25rem; margin-bottom: 1.5rem; color: var(--brand-primary); text-align: center;">Iniciar Sesión</h2>
        
        <form id="loginForm">
          <div class="form-group">
            <label><i class="fa-solid fa-envelope" style="margin-right: 6px; color: var(--brand-accent);"></i> Correo Electrónico</label>
            <input type="email" id="loginEmail" class="form-control" placeholder="admin@gestix.com" value="admin@gestix.com" required />
          </div>

          <div class="form-group" style="margin-bottom: 1.75rem;">
            <label><i class="fa-solid fa-lock" style="margin-right: 6px; color: var(--brand-accent);"></i> Contraseña</label>
            <input type="password" id="loginPassword" class="form-control" placeholder="••••••••" value="Admin123*" required />
          </div>

          <div id="loginError" style="color: var(--danger); font-size: 0.85rem; margin-bottom: 1rem; display: none; text-align: center;"></div>

          <button type="submit" class="btn-primary" style="width: 100%; padding: 0.9rem; font-size: 1rem; border-radius: 12px;">
            <i class="fa-solid fa-right-to-bracket"></i> Ingresar al Sistema
          </button>
        </form>

        <div style="margin-top: 1.5rem; padding-top: 1.25rem; border-top: 1px dashed #e2e8f0; font-size: 0.8rem; color: var(--text-muted); text-align: center;">
          <strong>Cuentas de Acceso Rápido Demo:</strong><br>
          <span style="display:inline-block; margin-top:4px;">🔑 <b>Admin</b>: admin@gestix.com (Pass: Admin123*)</span><br>
          <span style="display:inline-block; margin-top:2px;">🔧 <b>Técnico</b>: tecnico@gestix.com (Pass: Tecnico123*)</span>
        </div>
      </div>
    </div>
  `;

  const form = document.getElementById('loginForm') as HTMLFormElement;
  const errDiv = document.getElementById('loginError') as HTMLDivElement;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errDiv.style.display = 'none';
    const email = (document.getElementById('loginEmail') as HTMLInputElement).value;
    const password = (document.getElementById('loginPassword') as HTMLInputElement).value;

    const res = await api.login(email, password);
    if (res.success && res.user) {
      currentUser = res.user;
      renderMainLayout(container);
    } else {
      errDiv.innerText = res.message || 'Error al iniciar sesión';
      errDiv.style.display = 'block';
    }
  });
}

// ----------------------------------------------------
// 2. LAYOUT PRINCIPAL (HEADER + BODY + BOTTOM NAV MOBILE)
// ----------------------------------------------------
function renderMainLayout(container: HTMLElement) {
  container.innerHTML = `
    <!-- Header Superior Iluminado -->
    <header style="background: #ffffff; padding: 0.85rem 1.25rem; border-bottom: 1px solid #e2e8f0; position: sticky; top: 0; z-index: 100; box-shadow: var(--shadow-sm); display: flex; align-items: center; justify-content: space-between;">
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <div style="width: 36px; height: 36px; background: var(--brand-gradient); border-radius: 10px; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 10px rgba(37,99,235,0.3);">
          <i class="fa-solid fa-laptop-medical" style="color: #ffffff; font-size: 1.1rem;"></i>
        </div>
        <div>
          <h2 style="font-size: 1.15rem; font-weight: 800; line-height: 1.1; color: var(--brand-primary);">GESTIX</h2>
          <span style="font-size: 0.72rem; color: var(--brand-accent); font-weight: 700; text-transform: uppercase;">
            ${currentUser?.role} • ${currentUser?.fullName.split(' ')[0]}
          </span>
        </div>
      </div>

      <div style="display: flex; align-items: center; gap: 0.5rem;">
        <button id="btnHeaderNewOrder" class="btn-primary" style="padding: 0.45rem 0.85rem; font-size: 0.8rem; border-radius: 8px;">
          <i class="fa-solid fa-plus"></i> Recepción
        </button>
        <button id="btnLogout" class="btn-icon" title="Cerrar Sesión" style="width: 34px; height: 34px; border-radius: 8px;">
          <i class="fa-solid fa-power-off" style="color: var(--danger);"></i>
        </button>
      </div>
    </header>

    <!-- Contenido Dinámico de las Vistas -->
    <main id="mainContent" style="flex: 1; padding: 1.25rem; padding-bottom: 5.5rem; overflow-y: auto;"></main>

    <!-- Barra de Navegación Móvil Inferior Iluminada -->
    <nav style="position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 480px; background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(12px); border-top: 1px solid #e2e8f0; display: flex; justify-content: space-around; padding: 0.5rem 0.25rem; z-index: 100; box-shadow: 0 -4px 20px rgba(15, 23, 42, 0.06);">
      <button class="nav-item ${activeTab === 'dashboard' ? 'active' : ''}" data-tab="dashboard">
        <i class="fa-solid fa-chart-pie"></i>
        <span>Inicio</span>
      </button>
      <button class="nav-item ${activeTab === 'inventory' ? 'active' : ''}" data-tab="inventory">
        <i class="fa-solid fa-boxes-stacked"></i>
        <span>Stock</span>
      </button>
      <button class="nav-item ${activeTab === 'reception' ? 'active' : ''}" data-tab="reception">
        <i class="fa-solid fa-screwdriver-wrench"></i>
        <span>Equipos</span>
      </button>
      <button class="nav-item ${activeTab === 'quotations' ? 'active' : ''}" data-tab="quotations">
        <i class="fa-solid fa-file-invoice-dollar"></i>
        <span>Cotizar</span>
      </button>
      <button class="nav-item ${activeTab === 'invoices' ? 'active' : ''}" data-tab="invoices">
        <i class="fa-solid fa-receipt"></i>
        <span>Facturas</span>
      </button>
      <button class="nav-item ${activeTab === 'clients' ? 'active' : ''}" data-tab="clients">
        <i class="fa-solid fa-users"></i>
        <span>Clientes</span>
      </button>
      ${currentUser?.canManageUsers ? `
        <button class="nav-item ${activeTab === 'users' ? 'active' : ''}" data-tab="users">
          <i class="fa-solid fa-user-shield"></i>
          <span>Usuarios</span>
        </button>
      ` : ''}
    </nav>

    <style>
      .nav-item {
        background: transparent;
        border: none;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.2rem;
        color: #64748b;
        font-size: 0.68rem;
        font-weight: 700;
        cursor: pointer;
        padding: 0.3rem 0.5rem;
        border-radius: 8px;
        transition: var(--transition-fast);
      }
      .nav-item i {
        font-size: 1.15rem;
      }
      .nav-item.active {
        color: var(--brand-accent);
        transform: translateY(-2px);
      }
      .nav-item.active i {
        color: var(--brand-accent);
        text-shadow: 0 0 12px rgba(37, 99, 235, 0.4);
      }
    </style>
  `;

  // Listeners de navegación
  const navButtons = container.querySelectorAll('.nav-item');
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      if (tab) {
        activeTab = tab;
        navButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderActiveView();
      }
    });
  });

  // Logout
  const logoutBtn = document.getElementById('btnLogout');
  logoutBtn?.addEventListener('click', () => {
    if (confirm('¿Desea cerrar la sesión actual?')) {
      api.logout();
      currentUser = null;
      renderLogin(container);
    }
  });

  // Botón Recepción Rápida en Header
  const headerNewOrder = document.getElementById('btnHeaderNewOrder');
  headerNewOrder?.addEventListener('click', () => {
    activeTab = 'reception';
    const recBtn = container.querySelector('[data-tab="reception"]');
    navButtons.forEach(b => b.classList.remove('active'));
    recBtn?.classList.add('active');
    renderActiveView();
    openNewOrderModal();
  });

  renderActiveView();
}

// Renderizar la vista según pestaña activa
function renderActiveView() {
  const main = document.getElementById('mainContent');
  if (!main) return;

  switch (activeTab) {
    case 'dashboard': renderDashboardView(main); break;
    case 'inventory': renderInventoryView(main); break;
    case 'reception': renderReceptionView(main); break;
    case 'quotations': renderQuotationsView(main); break;
    case 'invoices': renderInvoicesView(main); break;
    case 'clients': renderClientsView(main); break;
    case 'users': renderUsersView(main); break;
    default: renderDashboardView(main); break;
  }
}

// ----------------------------------------------------
// 3. MÓDULO DASHBOARD
// ----------------------------------------------------
async function renderDashboardView(container: HTMLElement) {
  container.innerHTML = `
    <div style="text-align: center; padding: 2rem;">
      <i class="fa-solid fa-spinner fa-spin" style="font-size: 2rem; color: var(--brand-accent);"></i>
      <p style="margin-top: 0.5rem;">Cargando resumen del taller...</p>
    </div>
  `;

  try {
    const data = await api.getDashboardSummary();
    const { kpis, recentOrders, criticalStock } = data;

    container.innerHTML = `
      <div class="animate-fade">
        <!-- Saludo y Estado -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <div>
            <h1 style="font-size: 1.35rem; color: var(--brand-primary);">Hola, ${currentUser?.fullName.split(' ')[0]} 👋</h1>
            <p style="font-size: 0.85rem; color: var(--text-muted);">Resumen operativo y finanzas en tiempo real</p>
          </div>
          <span class="badge badge-success" style="padding: 0.35rem 0.75rem; font-size: 0.75rem; box-shadow: 0 0 12px rgba(16, 185, 129, 0.25);">
            <i class="fa-solid fa-circle-check" style="margin-right: 4px;"></i> Sistema Online
          </span>
        </div>

        <!-- Tarjetas KPIs Iluminadas -->
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.85rem; margin-bottom: 1.5rem;">
          
          <div class="glow-card" style="border-left: 4px solid #2563eb;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <div>
                <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: 700;">EN TALLER</span>
                <h3 style="font-size: 1.6rem; color: var(--brand-primary); margin-top: 2px;">${kpis.activeOrders}</h3>
              </div>
              <div style="width: 36px; height: 36px; background: #eff6ff; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: var(--brand-accent);">
                <i class="fa-solid fa-wrench"></i>
              </div>
            </div>
            <div style="margin-top: 0.5rem; font-size: 0.75rem; color: var(--text-muted);">
              <span style="color: var(--brand-accent); font-weight: 700;">${kpis.inRepair}</span> en reparación activa
            </div>
          </div>

          <div class="glow-card" style="border-left: 4px solid #10b981;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <div>
                <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: 700;">LISTOS</span>
                <h3 style="font-size: 1.6rem; color: var(--success); margin-top: 2px;">${kpis.readyForDelivery}</h3>
              </div>
              <div style="width: 36px; height: 36px; background: #ecfdf5; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: var(--success);">
                <i class="fa-solid fa-circle-check"></i>
              </div>
            </div>
            <div style="margin-top: 0.5rem; font-size: 0.75rem; color: var(--text-muted);">
              Listos para cobrar y entregar
            </div>
          </div>

          <div class="glow-card" style="border-left: 4px solid #f59e0b;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <div>
                <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: 700;">FACTURADO</span>
                <h3 style="font-size: 1.4rem; color: var(--brand-primary); margin-top: 2px;">$${kpis.totalBilled.toFixed(2)}</h3>
              </div>
              <div style="width: 36px; height: 36px; background: #fffbeb; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: var(--warning);">
                <i class="fa-solid fa-dollar-sign"></i>
              </div>
            </div>
            <div style="margin-top: 0.5rem; font-size: 0.75rem; color: var(--danger);">
              Por cobrar: $${kpis.pendingToCollect.toFixed(2)}
            </div>
          </div>

          <div class="glow-card" style="border-left: 4px solid #ef4444;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <div>
                <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: 700;">STOCK ALERTA</span>
                <h3 style="font-size: 1.6rem; color: ${kpis.lowStockProducts > 0 ? 'var(--danger)' : 'var(--success)'}; margin-top: 2px;">${kpis.lowStockProducts}</h3>
              </div>
              <div style="width: 36px; height: 36px; background: #fef2f2; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: var(--danger);">
                <i class="fa-solid fa-triangle-exclamation"></i>
              </div>
            </div>
            <div style="margin-top: 0.5rem; font-size: 0.75rem; color: var(--text-muted);">
              ${kpis.totalProducts} productos registrados
            </div>
          </div>

        </div>

        <!-- Accesos Rápidos con Efecto Glow -->
        <div style="margin-bottom: 1.5rem;">
          <h3 style="font-size: 0.95rem; margin-bottom: 0.75rem; color: var(--brand-primary);">Acciones Rápidas</h3>
          <div style="display: flex; gap: 0.6rem; overflow-x: auto; padding-bottom: 0.4rem;">
            <button id="dashBtnNewRec" class="btn-secondary" style="white-space: nowrap; font-size: 0.8rem; padding: 0.6rem 0.9rem; border-radius: 10px;">
              <i class="fa-solid fa-laptop" style="color: var(--brand-accent);"></i> Ingresar Equipo
            </button>
            <button id="dashBtnNewProd" class="btn-secondary" style="white-space: nowrap; font-size: 0.8rem; padding: 0.6rem 0.9rem; border-radius: 10px;">
              <i class="fa-solid fa-box-open" style="color: var(--brand-cyan);"></i> Nuevo Producto
            </button>
            <button id="dashBtnNewQuot" class="btn-secondary" style="white-space: nowrap; font-size: 0.8rem; padding: 0.6rem 0.9rem; border-radius: 10px;">
              <i class="fa-solid fa-file-circle-plus" style="color: var(--warning);"></i> Crear Cotización
            </button>
          </div>
        </div>

        <!-- Órdenes Recientes -->
        <div style="margin-bottom: 1.5rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
            <h3 style="font-size: 1rem; color: var(--brand-primary);">Últimos Equipos en Taller</h3>
            <span style="font-size: 0.78rem; color: var(--brand-accent); font-weight: 700; cursor: pointer;" id="dashViewAllOrders">Ver todos</span>
          </div>

          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${recentOrders.length === 0 ? '<p style="font-size: 0.85rem;">No hay órdenes registradas.</p>' : ''}
            ${recentOrders.map((o: any) => `
              <div class="glow-card glow-card-interactive order-card-item" data-id="${o.id}">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.35rem;">
                  <div>
                    <span style="font-weight: 800; font-size: 0.88rem; color: var(--brand-primary);">${o.orderNumber}</span>
                    <span style="font-size: 0.8rem; color: var(--text-muted); margin-left: 6px;">• ${o.clientName}</span>
                  </div>
                  <span class="badge ${getStatusBadgeClass(o.status)}">${o.status}</span>
                </div>
                <div style="font-size: 0.82rem; color: var(--text-main); font-weight: 600;">
                  <i class="fa-solid fa-computer" style="color: var(--brand-accent); margin-right: 4px;"></i>
                  ${o.brand} ${o.model} (${o.deviceType})
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Alertas de Stock Bajo -->
        ${criticalStock.length > 0 ? `
          <div>
            <h3 style="font-size: 1rem; color: var(--danger); margin-bottom: 0.75rem;">
              <i class="fa-solid fa-triangle-exclamation"></i> Repuestos con Stock Crítico
            </h3>
            <div style="display: flex; flex-direction: column; gap: 0.5rem;">
              ${criticalStock.map((p: any) => `
                <div style="background: #fff; padding: 0.75rem 1rem; border-radius: 12px; border: 1px solid #fee2e2; display: flex; justify-content: space-between; align-items: center; box-shadow: var(--shadow-sm);">
                  <div>
                    <div style="font-weight: 700; font-size: 0.85rem; color: var(--brand-primary);">${p.name}</div>
                    <div style="font-size: 0.72rem; color: var(--text-muted);">${p.sku} • ${p.category}</div>
                  </div>
                  <span class="badge badge-danger">${p.stock} unid.</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

      </div>
    `;

    // Eventos de botones del dashboard
    document.getElementById('dashBtnNewRec')?.addEventListener('click', () => {
      activeTab = 'reception';
      renderActiveView();
      openNewOrderModal();
    });

    document.getElementById('dashBtnNewProd')?.addEventListener('click', () => {
      activeTab = 'inventory';
      renderActiveView();
      openNewProductModal();
    });

    document.getElementById('dashBtnNewQuot')?.addEventListener('click', () => {
      activeTab = 'quotations';
      renderActiveView();
      openNewQuotationModal();
    });

    document.getElementById('dashViewAllOrders')?.addEventListener('click', () => {
      activeTab = 'reception';
      renderActiveView();
    });

  } catch (err: any) {
    container.innerHTML = `
      <div style="text-align: center; padding: 2rem; color: var(--danger);">
        <i class="fa-solid fa-triangle-exclamation" style="font-size: 2rem;"></i>
        <p style="margin-top: 0.5rem;">Error al cargar datos del Dashboard.</p>
        <p style="font-size: 0.8rem; color: var(--text-muted);">Asegúrate de que la API de .NET esté en ejecución.</p>
      </div>
    `;
  }
}

// ----------------------------------------------------
// 4. MÓDULO INVENTARIOS (Con Búsqueda, SKU Auto, Anti-duplicados y Stock +/-)
// ----------------------------------------------------
async function renderInventoryView(container: HTMLElement) {
  container.innerHTML = `
    <div class="animate-fade">
      <!-- Header del Módulo -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <div>
          <h1 style="font-size: 1.35rem; color: var(--brand-primary);">Inventario & Repuestos</h1>
          <p style="font-size: 0.82rem; color: var(--text-muted);">Control de existencias y SKU inteligente</p>
        </div>
        ${currentUser?.canManageInventory ? `
          <button id="btnNewProduct" class="btn-primary" style="padding: 0.55rem 0.95rem; font-size: 0.85rem; border-radius: 10px;">
            <i class="fa-solid fa-plus"></i> Nuevo
          </button>
        ` : ''}
      </div>

      <!-- Buscador y Filtros en Tiempo Real -->
      <div class="glow-card" style="padding: 0.85rem; margin-bottom: 1rem;">
        <div style="position: relative; margin-bottom: 0.6rem;">
          <i class="fa-solid fa-magnifying-glass" style="position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: var(--brand-accent);"></i>
          <input type="text" id="inventorySearch" class="form-control" placeholder="Buscar por Nombre, SKU, Categoría..." style="padding-left: 2.5rem;" />
        </div>

        <div style="display: flex; gap: 0.5rem; overflow-x: auto; padding-bottom: 0.2rem;">
          <button class="filter-cat active" data-cat="Todos">Todos</button>
          <button class="filter-cat" data-cat="Memorias RAM">RAM</button>
          <button class="filter-cat" data-cat="Almacenamiento SSD">SSD</button>
          <button class="filter-cat" data-cat="Pantallas">Pantallas</button>
          <button class="filter-cat" data-cat="Refrigeración">Térmico</button>
          <button class="filter-cat" data-cat="Alimentación">Cargadores</button>
        </div>
      </div>

      <div id="inventoryList" style="display: flex; flex-direction: column; gap: 0.75rem;">
        <div style="text-align: center; padding: 2rem;">
          <i class="fa-solid fa-spinner fa-spin" style="font-size: 1.8rem; color: var(--brand-accent);"></i>
        </div>
      </div>
    </div>

    <style>
      .filter-cat {
        background: #f1f5f9;
        border: none;
        padding: 0.35rem 0.75rem;
        border-radius: 8px;
        font-size: 0.75rem;
        font-weight: 700;
        color: var(--text-muted);
        white-space: nowrap;
        cursor: pointer;
      }
      .filter-cat.active {
        background: var(--brand-primary);
        color: #ffffff;
      }
    </style>
  `;

  let currentCat = 'Todos';
  const listDiv = document.getElementById('inventoryList') as HTMLDivElement;
  const searchInput = document.getElementById('inventorySearch') as HTMLInputElement;

  async function loadProducts() {
    try {
      const products = await api.getProducts(searchInput.value, currentCat);
      if (products.length === 0) {
        listDiv.innerHTML = `
          <div style="text-align: center; padding: 2.5rem; background: #fff; border-radius: 16px; border: 1px dashed #cbd5e1;">
            <i class="fa-solid fa-box-open" style="font-size: 2.5rem; color: #94a3b8; margin-bottom: 0.5rem;"></i>
            <p style="font-weight: 700; color: var(--brand-primary);">No se encontraron productos</p>
            <p style="font-size: 0.8rem; color: var(--text-muted);">Prueba con otros términos o registra un nuevo producto.</p>
          </div>
        `;
        return;
      }

      listDiv.innerHTML = products.map((p: any) => `
        <div class="glow-card" style="padding: 1rem;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.4rem;">
            <div style="flex: 1; padding-right: 0.5rem;">
              <span style="font-size: 0.72rem; color: var(--brand-accent); font-weight: 800; letter-spacing: 0.04em;">
                <i class="fa-solid fa-barcode"></i> ${p.sku}
              </span>
              <h3 style="font-size: 0.98rem; color: var(--brand-primary); margin-top: 2px;">${p.name}</h3>
              <span style="font-size: 0.75rem; color: var(--text-muted);">${p.category} • ${p.location}</span>
            </div>
            
            <div style="text-align: right;">
              <span class="badge ${p.stock <= p.minStockAlert ? 'badge-danger' : 'badge-success'}" style="font-size: 0.8rem; padding: 0.35rem 0.65rem;">
                ${p.stock} unid.
              </span>
              <div style="font-weight: 800; font-size: 1.1rem; color: var(--brand-primary); margin-top: 0.3rem;">
                $${p.salePrice.toFixed(2)}
              </div>
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.75rem; padding-top: 0.65rem; border-top: 1px solid #f1f5f9;">
            <span style="font-size: 0.75rem; color: var(--text-muted);">Costo: $${p.costPrice.toFixed(2)}</span>

            <div style="display: flex; gap: 0.4rem;">
              ${currentUser?.canAdjustStock ? `
                <button class="btn-secondary btn-stock-adjust" data-id="${p.id}" data-name="${p.name}" data-stock="${p.stock}" style="padding: 0.35rem 0.65rem; font-size: 0.75rem; border-radius: 8px;">
                  <i class="fa-solid fa-arrow-right-arrow-left"></i> Stock +/-
                </button>
              ` : ''}

              ${currentUser?.canManageInventory ? `
                <button class="btn-icon btn-edit-product" data-id="${p.id}" style="width: 32px; height: 32px; border-radius: 8px;">
                  <i class="fa-solid fa-pen-to-square" style="font-size: 0.8rem;"></i>
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      `).join('');

      // Listeners de Stock +/-
      listDiv.querySelectorAll('.btn-stock-adjust').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = Number(btn.getAttribute('data-id'));
          const name = btn.getAttribute('data-name') || '';
          const stock = Number(btn.getAttribute('data-stock'));
          openStockAdjustModal(id, name, stock, loadProducts);
        });
      });

      // Listeners de Editar Producto
      listDiv.querySelectorAll('.btn-edit-product').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = Number(btn.getAttribute('data-id'));
          const p = products.find((item: any) => item.id === id);
          if (p) openEditProductModal(p, loadProducts);
        });
      });

    } catch (err) {
      listDiv.innerHTML = '<p style="color: var(--danger); text-align:center;">Error al cargar el inventario.</p>';
    }
  }

  // Eventos de búsqueda y filtro
  searchInput.addEventListener('input', () => loadProducts());

  container.querySelectorAll('.filter-cat').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.filter-cat').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCat = btn.getAttribute('data-cat') || 'Todos';
      loadProducts();
    });
  });

  document.getElementById('btnNewProduct')?.addEventListener('click', () => {
    openNewProductModal(loadProducts);
  });

  loadProducts();
}

// Modal para Agregar Producto (con SKU automático y validación anti-duplicados)
function openNewProductModal(onSuccess?: () => void) {
  const modalDiv = document.createElement('div');
  modalDiv.className = 'modal-backdrop';
  modalDiv.innerHTML = `
    <div class="modal-content">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
        <h2 style="font-size: 1.2rem; color: var(--brand-primary);">
          <i class="fa-solid fa-box-open" style="color: var(--brand-accent);"></i> Nuevo Producto
        </h2>
        <button id="modalClose" class="btn-icon" style="width: 32px; height: 32px; border-radius: 8px;">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <form id="newProductForm">
        <div class="form-group">
          <label>Nombre del Producto *</label>
          <input type="text" id="prodName" class="form-control" placeholder="Ej: Memoria RAM DDR4 16GB" required />
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label>Categoría</label>
            <select id="prodCat" class="form-control">
              <option value="Memorias RAM">Memorias RAM</option>
              <option value="Almacenamiento SSD">Almacenamiento SSD</option>
              <option value="Pantallas">Pantallas</option>
              <option value="Refrigeración">Refrigeración</option>
              <option value="Alimentación">Alimentación</option>
              <option value="Teclados">Teclados</option>
              <option value="General">General / Varios</option>
            </select>
          </div>

          <div class="form-group">
            <label>Ubicación en Taller</label>
            <input type="text" id="prodLocation" class="form-control" placeholder="Estante A-1" value="Estante A-1" />
          </div>
        </div>

        <!-- SKU con Generación Automática -->
        <div class="form-group">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <label>Código SKU (Identificador Único)</label>
            <span id="btnAutoSku" style="font-size: 0.75rem; color: var(--brand-accent); font-weight: 700; cursor: pointer;">
              <i class="fa-solid fa-wand-magic-sparkles"></i> Generar Automático
            </span>
          </div>
          <input type="text" id="prodSku" class="form-control" placeholder="Se generará automáticamente si se deja vacío" />
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label>Precio Costo ($)</label>
            <input type="number" step="0.01" id="prodCost" class="form-control" placeholder="0.00" value="0.00" required />
          </div>

          <div class="form-group">
            <label>Precio Venta ($) *</label>
            <input type="number" step="0.01" id="prodPrice" class="form-control" placeholder="0.00" required />
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label>Stock Inicial</label>
            <input type="number" id="prodStock" class="form-control" placeholder="0" value="1" required />
          </div>

          <div class="form-group">
            <label>Alerta Mínima</label>
            <input type="number" id="prodMinAlert" class="form-control" placeholder="3" value="3" required />
          </div>
        </div>

        <div class="form-group">
          <label>Descripción / Notas Técnicas</label>
          <textarea id="prodDesc" class="form-control" rows="2" placeholder="Detalles de compatibilidad o especificaciones"></textarea>
        </div>

        <div id="modalError" style="color: var(--danger); font-size: 0.85rem; margin-bottom: 0.8rem; display: none; background: #fee2e2; padding: 0.6rem; border-radius: 8px;"></div>

        <div style="display: flex; gap: 0.75rem; margin-top: 1rem;">
          <button type="button" id="modalCancel" class="btn-secondary" style="flex: 1;">Cancelar</button>
          <button type="submit" class="btn-primary" style="flex: 2;">
            <i class="fa-solid fa-floppy-disk"></i> Guardar Producto
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modalDiv);

  const close = () => modalDiv.remove();
  modalDiv.querySelector('#modalClose')?.addEventListener('click', close);
  modalDiv.querySelector('#modalCancel')?.addEventListener('click', close);

  // Auto SKU
  modalDiv.querySelector('#btnAutoSku')?.addEventListener('click', async () => {
    const cat = (modalDiv.querySelector('#prodCat') as HTMLSelectElement).value;
    const name = (modalDiv.querySelector('#prodName') as HTMLInputElement).value || 'Producto';
    const res = await api.generateSku(cat, name);
    if (res.sku) {
      (modalDiv.querySelector('#prodSku') as HTMLInputElement).value = res.sku;
    }
  });

  // Envío con validación anti-duplicados
  const form = modalDiv.querySelector('#newProductForm') as HTMLFormElement;
  const errDiv = modalDiv.querySelector('#modalError') as HTMLDivElement;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errDiv.style.display = 'none';

    const productData = {
      name: (modalDiv.querySelector('#prodName') as HTMLInputElement).value,
      category: (modalDiv.querySelector('#prodCat') as HTMLSelectElement).value,
      location: (modalDiv.querySelector('#prodLocation') as HTMLInputElement).value,
      sku: (modalDiv.querySelector('#prodSku') as HTMLInputElement).value,
      costPrice: parseFloat((modalDiv.querySelector('#prodCost') as HTMLInputElement).value) || 0,
      salePrice: parseFloat((modalDiv.querySelector('#prodPrice') as HTMLInputElement).value) || 0,
      stock: parseInt((modalDiv.querySelector('#prodStock') as HTMLInputElement).value) || 0,
      minStockAlert: parseInt((modalDiv.querySelector('#prodMinAlert') as HTMLInputElement).value) || 3,
      description: (modalDiv.querySelector('#prodDesc') as HTMLTextAreaElement).value,
    };

    try {
      await api.createProduct(productData);
      close();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      errDiv.innerText = err.message || 'Error al guardar el producto.';
      errDiv.style.display = 'block';
    }
  });
}

// Modal para Editar Producto
function openEditProductModal(product: any, onSuccess?: () => void) {
  const modalDiv = document.createElement('div');
  modalDiv.className = 'modal-backdrop';
  modalDiv.innerHTML = `
    <div class="modal-content">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
        <h2 style="font-size: 1.2rem; color: var(--brand-primary);">
          <i class="fa-solid fa-pen-to-square" style="color: var(--brand-accent);"></i> Editar Producto
        </h2>
        <button id="modalClose" class="btn-icon" style="width: 32px; height: 32px; border-radius: 8px;">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <form id="editProductForm">
        <div class="form-group">
          <label>Código SKU</label>
          <input type="text" id="editSku" class="form-control" value="${product.sku}" required />
        </div>

        <div class="form-group">
          <label>Nombre del Producto *</label>
          <input type="text" id="editName" class="form-control" value="${product.name}" required />
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label>Categoría</label>
            <input type="text" id="editCat" class="form-control" value="${product.category}" required />
          </div>

          <div class="form-group">
            <label>Ubicación</label>
            <input type="text" id="editLocation" class="form-control" value="${product.location}" />
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label>Precio Costo ($)</label>
            <input type="number" step="0.01" id="editCost" class="form-control" value="${product.costPrice}" required />
          </div>

          <div class="form-group">
            <label>Precio Venta ($) *</label>
            <input type="number" step="0.01" id="editPrice" class="form-control" value="${product.salePrice}" required />
          </div>
        </div>

        <div class="form-group">
          <label>Alerta Mínima de Stock</label>
          <input type="number" id="editMinAlert" class="form-control" value="${product.minStockAlert}" required />
        </div>

        <div class="form-group">
          <label>Descripción</label>
          <textarea id="editDesc" class="form-control" rows="2">${product.description || ''}</textarea>
        </div>

        <div id="editError" style="color: var(--danger); font-size: 0.85rem; margin-bottom: 0.8rem; display: none; background: #fee2e2; padding: 0.6rem; border-radius: 8px;"></div>

        <div style="display: flex; gap: 0.75rem; margin-top: 1rem;">
          <button type="button" id="btnDeleteProd" class="btn-secondary" style="color: var(--danger); border-color: #fee2e2;">
            <i class="fa-solid fa-trash"></i>
          </button>
          <button type="submit" class="btn-primary" style="flex: 1;">
            <i class="fa-solid fa-check"></i> Actualizar
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modalDiv);
  const close = () => modalDiv.remove();
  modalDiv.querySelector('#modalClose')?.addEventListener('click', close);

  modalDiv.querySelector('#btnDeleteProd')?.addEventListener('click', async () => {
    if (confirm(`¿Está seguro de eliminar el producto "${product.name}"?`)) {
      await api.deleteProduct(product.id);
      close();
      if (onSuccess) onSuccess();
    }
  });

  const form = modalDiv.querySelector('#editProductForm') as HTMLFormElement;
  const errDiv = modalDiv.querySelector('#editError') as HTMLDivElement;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errDiv.style.display = 'none';

    const updated = {
      sku: (modalDiv.querySelector('#editSku') as HTMLInputElement).value,
      name: (modalDiv.querySelector('#editName') as HTMLInputElement).value,
      category: (modalDiv.querySelector('#editCat') as HTMLInputElement).value,
      location: (modalDiv.querySelector('#editLocation') as HTMLInputElement).value,
      costPrice: parseFloat((modalDiv.querySelector('#editCost') as HTMLInputElement).value) || 0,
      salePrice: parseFloat((modalDiv.querySelector('#editPrice') as HTMLInputElement).value) || 0,
      minStockAlert: parseInt((modalDiv.querySelector('#editMinAlert') as HTMLInputElement).value) || 3,
      description: (modalDiv.querySelector('#editDesc') as HTMLTextAreaElement).value,
    };

    try {
      await api.updateProduct(product.id, updated);
      close();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      errDiv.innerText = err.message || 'Error al actualizar.';
      errDiv.style.display = 'block';
    }
  });
}

// Modal para Ajustar Stock (+ / -) con Razón de Auditoría
function openStockAdjustModal(productId: number, productName: string, currentStock: number, onSuccess?: () => void) {
  const modalDiv = document.createElement('div');
  modalDiv.className = 'modal-backdrop';
  modalDiv.innerHTML = `
    <div class="modal-content">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
        <div>
          <h2 style="font-size: 1.15rem; color: var(--brand-primary);">Ajuste de Stock</h2>
          <span style="font-size: 0.8rem; color: var(--text-muted);">${productName}</span>
        </div>
        <button id="modalClose" class="btn-icon" style="width: 32px; height: 32px; border-radius: 8px;">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div style="background: #f8fafc; padding: 1rem; border-radius: 12px; text-align: center; margin-bottom: 1.25rem; border: 1px solid #e2e8f0;">
        <span style="font-size: 0.8rem; color: var(--text-muted);">Stock Actual Disponible:</span>
        <h3 style="font-size: 1.8rem; color: var(--brand-primary); margin-top: 2px;">${currentStock} <span style="font-size: 0.9rem; font-weight: normal;">unidades</span></h3>
      </div>

      <form id="stockForm">
        <div class="form-group">
          <label>Tipo de Movimiento</label>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
            <label style="background: #ecfdf5; border: 1.5px solid #10b981; padding: 0.75rem; border-radius: 10px; text-align: center; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; color: #065f46; font-weight: 700;">
              <input type="radio" name="adjustType" value="add" checked /> Entrada (+)
            </label>
            <label style="background: #fef2f2; border: 1.5px solid #ef4444; padding: 0.75rem; border-radius: 10px; text-align: center; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; color: #991b1b; font-weight: 700;">
              <input type="radio" name="adjustType" value="remove" /> Salida (-)
            </label>
          </div>
        </div>

        <div class="form-group">
          <label>Cantidad de Unidades</label>
          <input type="number" id="adjustQty" class="form-control" placeholder="1" value="1" min="1" required />
        </div>

        <div class="form-group">
          <label>Motivo del Ajuste</label>
          <select id="adjustReason" class="form-control">
            <option value="Compra / Reabastecimiento">Compra / Reabastecimiento de proveedor</option>
            <option value="Uso en Reparación de Taller">Uso en Reparación de Taller</option>
            <option value="Merma o Repuesto Dañado">Merma o Repuesto Dañado</option>
            <option value="Ajuste de Conteo Físico">Ajuste de Conteo Físico</option>
            <option value="Devolución de Garantía">Devolución de Garantía</option>
          </select>
        </div>

        <div id="stockError" style="color: var(--danger); font-size: 0.85rem; margin-bottom: 0.8rem; display: none; background: #fee2e2; padding: 0.6rem; border-radius: 8px;"></div>

        <div style="display: flex; gap: 0.75rem; margin-top: 1rem;">
          <button type="button" id="modalCancel" class="btn-secondary" style="flex: 1;">Cancelar</button>
          <button type="submit" class="btn-primary" style="flex: 2;">
            <i class="fa-solid fa-check"></i> Aplicar Ajuste
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modalDiv);
  const close = () => modalDiv.remove();
  modalDiv.querySelector('#modalClose')?.addEventListener('click', close);
  modalDiv.querySelector('#modalCancel')?.addEventListener('click', close);

  const form = modalDiv.querySelector('#stockForm') as HTMLFormElement;
  const errDiv = modalDiv.querySelector('#stockError') as HTMLDivElement;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errDiv.style.display = 'none';

    const type = (modalDiv.querySelector('input[name="adjustType"]:checked') as HTMLInputElement).value;
    const qty = parseInt((modalDiv.querySelector('#adjustQty') as HTMLInputElement).value) || 0;
    const reason = (modalDiv.querySelector('#adjustReason') as HTMLSelectElement).value;

    const quantityChange = type === 'add' ? qty : -qty;

    try {
      await api.adjustStock(productId, quantityChange, reason);
      close();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      errDiv.innerText = err.message || 'Error al ajustar stock.';
      errDiv.style.display = 'block';
    }
  });
}

// ----------------------------------------------------
// 5. MÓDULO RECEPCIÓN DE EQUIPOS (Órdenes de Servicio)
// ----------------------------------------------------
async function renderReceptionView(container: HTMLElement) {
  container.innerHTML = `
    <div class="animate-fade">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <div>
          <h1 style="font-size: 1.35rem; color: var(--brand-primary);">Recepción de Equipos</h1>
          <p style="font-size: 0.82rem; color: var(--text-muted);">Órdenes de soporte técnico y estado</p>
        </div>
        <button id="btnNewOrder" class="btn-primary" style="padding: 0.55rem 0.95rem; font-size: 0.85rem; border-radius: 10px;">
          <i class="fa-solid fa-plus"></i> Ingreso
        </button>
      </div>

      <!-- Filtros de Estado -->
      <div class="glow-card" style="padding: 0.85rem; margin-bottom: 1rem;">
        <input type="text" id="orderSearch" class="form-control" placeholder="Buscar por # Orden, Cliente, Marca..." style="margin-bottom: 0.6rem;" />
        <div style="display: flex; gap: 0.5rem; overflow-x: auto; padding-bottom: 0.2rem;">
          <button class="filter-status active" data-status="Todos">Todos</button>
          <button class="filter-status" data-status="Recibido">Recibido</button>
          <button class="filter-status" data-status="Diagnostico">Diagnóstico</button>
          <button class="filter-status" data-status="EnReparacion">En Reparación</button>
          <button class="filter-status" data-status="Listo">Listo</button>
          <button class="filter-status" data-status="Entregado">Entregado</button>
        </div>
      </div>

      <div id="ordersList" style="display: flex; flex-direction: column; gap: 0.75rem;">
        <div style="text-align: center; padding: 2rem;">
          <i class="fa-solid fa-spinner fa-spin" style="font-size: 1.8rem; color: var(--brand-accent);"></i>
        </div>
      </div>
    </div>

    <style>
      .filter-status {
        background: #f1f5f9;
        border: none;
        padding: 0.35rem 0.75rem;
        border-radius: 8px;
        font-size: 0.75rem;
        font-weight: 700;
        color: var(--text-muted);
        white-space: nowrap;
        cursor: pointer;
      }
      .filter-status.active {
        background: var(--brand-primary);
        color: #ffffff;
      }
    </style>
  `;

  let currentStatus = 'Todos';
  const listDiv = document.getElementById('ordersList') as HTMLDivElement;
  const searchInput = document.getElementById('orderSearch') as HTMLInputElement;

  async function loadOrders() {
    try {
      const orders = await api.getWorkOrders(currentStatus, searchInput.value);
      if (orders.length === 0) {
        listDiv.innerHTML = `
          <div style="text-align: center; padding: 2.5rem; background: #fff; border-radius: 16px; border: 1px dashed #cbd5e1;">
            <i class="fa-solid fa-laptop-medical" style="font-size: 2.5rem; color: #94a3b8; margin-bottom: 0.5rem;"></i>
            <p style="font-weight: 700; color: var(--brand-primary);">No hay órdenes registradas</p>
          </div>
        `;
        return;
      }

      listDiv.innerHTML = orders.map((o: any) => `
        <div class="glow-card" style="padding: 1rem;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
            <div>
              <span style="font-weight: 800; font-size: 0.95rem; color: var(--brand-primary);">${o.orderNumber}</span>
              <span class="badge ${getStatusBadgeClass(o.status)}" style="margin-left: 6px;">${o.status}</span>
            </div>
            <span class="badge ${o.priority === 'Urgente' || o.priority === 'Alta' ? 'badge-danger' : 'badge-info'}">
              ${o.priority}
            </span>
          </div>

          <div style="font-size: 0.9rem; font-weight: 700; color: var(--brand-primary); margin-bottom: 0.25rem;">
            <i class="fa-solid fa-laptop" style="color: var(--brand-accent); margin-right: 4px;"></i>
            ${o.brand} ${o.model} (${o.deviceType})
          </div>

          <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.4rem;">
            <i class="fa-solid fa-user" style="margin-right: 4px;"></i> Cliente: <b>${o.client?.fullName || 'No asignado'}</b> 
            ${o.client?.phone ? `(${o.client.phone})` : ''}
          </div>

          <div style="background: #f8fafc; padding: 0.6rem 0.8rem; border-radius: 8px; font-size: 0.78rem; color: var(--text-main); margin-bottom: 0.6rem; border-left: 3px solid var(--brand-accent);">
            <b>Falla reportada:</b> ${o.reportedIssue}
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; padding-top: 0.5rem; border-top: 1px solid #f1f5f9;">
            <span style="font-weight: 700; color: var(--brand-primary);">Costo: $${o.estimatedCost.toFixed(2)}</span>
            <button class="btn-secondary btn-order-detail" data-id="${o.id}" style="padding: 0.35rem 0.75rem; font-size: 0.78rem; border-radius: 8px;">
              <i class="fa-solid fa-eye"></i> Gestionar Orden
            </button>
          </div>
        </div>
      `).join('');

      listDiv.querySelectorAll('.btn-order-detail').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = Number(btn.getAttribute('data-id'));
          const order = orders.find((item: any) => item.id === id);
          if (order) openOrderDetailModal(order, loadOrders);
        });
      });

    } catch (err) {
      listDiv.innerHTML = '<p style="color: var(--danger); text-align:center;">Error al cargar órdenes de servicio.</p>';
    }
  }

  searchInput.addEventListener('input', () => loadOrders());

  container.querySelectorAll('.filter-status').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.filter-status').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentStatus = btn.getAttribute('data-status') || 'Todos';
      loadOrders();
    });
  });

  document.getElementById('btnNewOrder')?.addEventListener('click', () => {
    openNewOrderModal(loadOrders);
  });

  loadOrders();
}

// Modal para Ingreso de Nuevo Equipo a Reparación
async function openNewOrderModal(onSuccess?: () => void) {
  let clients: any[] = [];
  try {
    clients = await api.getClients();
  } catch (e) {}

  const modalDiv = document.createElement('div');
  modalDiv.className = 'modal-backdrop';
  modalDiv.innerHTML = `
    <div class="modal-content">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
        <h2 style="font-size: 1.2rem; color: var(--brand-primary);">
          <i class="fa-solid fa-laptop-medical" style="color: var(--brand-accent);"></i> Recepción de Equipo
        </h2>
        <button id="modalClose" class="btn-icon" style="width: 32px; height: 32px; border-radius: 8px;">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <form id="newOrderForm">
        <div class="form-group">
          <label>Cliente Solicitante *</label>
          <select id="orderClient" class="form-control" required>
            <option value="">-- Seleccione Cliente --</option>
            ${clients.map(c => `<option value="${c.id}">${c.fullName} (${c.phone || c.email})</option>`).join('')}
          </select>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label>Tipo de Dispositivo</label>
            <select id="orderDeviceType" class="form-control">
              <option value="Laptop">Laptop / Portátil</option>
              <option value="Desktop">Desktop / PC Torre</option>
              <option value="All-in-One">All-in-One</option>
              <option value="Mac">Mac / MacBook</option>
              <option value="Consola">Consola de Videojuego</option>
            </select>
          </div>

          <div class="form-group">
            <label>Prioridad</label>
            <select id="orderPriority" class="form-control">
              <option value="Normal">Normal</option>
              <option value="Alta">Alta</option>
              <option value="Urgente">Urgente</option>
            </select>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label>Marca *</label>
            <input type="text" id="orderBrand" class="form-control" placeholder="Ej: Lenovo, Dell, Asus" required />
          </div>

          <div class="form-group">
            <label>Modelo *</label>
            <input type="text" id="orderModel" class="form-control" placeholder="Ej: ThinkPad E14" required />
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label>Número de Serie (S/N)</label>
            <input type="text" id="orderSerial" class="form-control" placeholder="SN123456" />
          </div>

          <div class="form-group">
            <label>Contraseña / PIN</label>
            <input type="text" id="orderPass" class="form-control" placeholder="1234 o Patrón" />
          </div>
        </div>

        <div class="form-group">
          <label>Accesorios Dejados</label>
          <input type="text" id="orderAcc" class="form-control" placeholder="Cargador original, Funda, Mouse, etc." />
        </div>

        <div class="form-group">
          <label>Falla Reportada por el Cliente *</label>
          <textarea id="orderIssue" class="form-control" rows="2" placeholder="Describa el problema detalladamente..." required></textarea>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label>Costo Estimado ($)</label>
            <input type="number" step="0.01" id="orderCost" class="form-control" placeholder="0.00" value="0.00" />
          </div>

          <div class="form-group">
            <label>Anticipo Recibido ($)</label>
            <input type="number" step="0.01" id="orderAdvance" class="form-control" placeholder="0.00" value="0.00" />
          </div>
        </div>

        <div id="orderError" style="color: var(--danger); font-size: 0.85rem; margin-bottom: 0.8rem; display: none; background: #fee2e2; padding: 0.6rem; border-radius: 8px;"></div>

        <div style="display: flex; gap: 0.75rem; margin-top: 1rem;">
          <button type="button" id="modalCancel" class="btn-secondary" style="flex: 1;">Cancelar</button>
          <button type="submit" class="btn-primary" style="flex: 2;">
            <i class="fa-solid fa-receipt"></i> Generar Orden
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modalDiv);
  const close = () => modalDiv.remove();
  modalDiv.querySelector('#modalClose')?.addEventListener('click', close);
  modalDiv.querySelector('#modalCancel')?.addEventListener('click', close);

  const form = modalDiv.querySelector('#newOrderForm') as HTMLFormElement;
  const errDiv = modalDiv.querySelector('#orderError') as HTMLDivElement;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errDiv.style.display = 'none';

    const orderData = {
      clientId: parseInt((modalDiv.querySelector('#orderClient') as HTMLSelectElement).value),
      deviceType: (modalDiv.querySelector('#orderDeviceType') as HTMLSelectElement).value,
      priority: (modalDiv.querySelector('#orderPriority') as HTMLSelectElement).value,
      brand: (modalDiv.querySelector('#orderBrand') as HTMLInputElement).value,
      model: (modalDiv.querySelector('#orderModel') as HTMLInputElement).value,
      serialNumber: (modalDiv.querySelector('#orderSerial') as HTMLInputElement).value,
      passcode: (modalDiv.querySelector('#orderPass') as HTMLInputElement).value,
      accessoriesReceived: (modalDiv.querySelector('#orderAcc') as HTMLInputElement).value,
      reportedIssue: (modalDiv.querySelector('#orderIssue') as HTMLTextAreaElement).value,
      estimatedCost: parseFloat((modalDiv.querySelector('#orderCost') as HTMLInputElement).value) || 0,
      advancePayment: parseFloat((modalDiv.querySelector('#orderAdvance') as HTMLInputElement).value) || 0,
      status: "Recibido"
    };

    try {
      await api.createWorkOrder(orderData);
      close();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      errDiv.innerText = err.message || 'Error al registrar orden.';
      errDiv.style.display = 'block';
    }
  });
}

// Modal de Detalle y Seguimiento de Orden (Cambiar Estado, Diagnóstico, Solución)
function openOrderDetailModal(order: any, onSuccess?: () => void) {
  const modalDiv = document.createElement('div');
  modalDiv.className = 'modal-backdrop';
  modalDiv.innerHTML = `
    <div class="modal-content">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
        <div>
          <h2 style="font-size: 1.2rem; color: var(--brand-primary);">${order.orderNumber}</h2>
          <span style="font-size: 0.8rem; color: var(--text-muted);">${order.brand} ${order.model}</span>
        </div>
        <button id="modalClose" class="btn-icon" style="width: 32px; height: 32px; border-radius: 8px;">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div class="glow-card" style="margin-bottom: 1.25rem; background: #f8fafc; border: 1px solid #e2e8f0;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;">
          <span style="font-size: 0.8rem; color: var(--text-muted);">Cliente:</span>
          <span style="font-weight: 700; font-size: 0.85rem; color: var(--brand-primary);">${order.client?.fullName || 'General'}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;">
          <span style="font-size: 0.8rem; color: var(--text-muted);">Accesorios:</span>
          <span style="font-size: 0.85rem;">${order.accessoriesReceived || 'Ninguno'}</span>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="font-size: 0.8rem; color: var(--text-muted);">PIN / Contraseña:</span>
          <span style="font-weight: 700; font-size: 0.85rem; color: var(--brand-accent);">${order.passcode || 'Sin contraseña'}</span>
        </div>
      </div>

      <form id="orderDetailForm">
        <div class="form-group">
          <label>Actualizar Estado del Equipo</label>
          <select id="editOrderStatus" class="form-control">
            <option value="Recibido" ${order.status === 'Recibido' ? 'selected' : ''}>1. Recibido en taller</option>
            <option value="Diagnostico" ${order.status === 'Diagnostico' ? 'selected' : ''}>2. En Diagnóstico</option>
            <option value="Presupuestado" ${order.status === 'Presupuestado' ? 'selected' : ''}>3. Presupuestado (Espera de Aprobación)</option>
            <option value="EnReparacion" ${order.status === 'EnReparacion' ? 'selected' : ''}>4. En Reparación Activa</option>
            <option value="Listo" ${order.status === 'Listo' ? 'selected' : ''}>5. Reparado y Listo para entrega</option>
            <option value="Entregado" ${order.status === 'Entregado' ? 'selected' : ''}>6. Entregado al Cliente</option>
          </select>
        </div>

        <div class="form-group">
          <label>Diagnóstico Técnico</label>
          <textarea id="editOrderDiagnosis" class="form-control" rows="2" placeholder="Detalles de la revisión">${order.technicalDiagnosis || ''}</textarea>
        </div>

        <div class="form-group">
          <label>Solución Realizada / Refacciones Usadas</label>
          <textarea id="editOrderSolution" class="form-control" rows="2" placeholder="Trabajo concluido">${order.solutionDetails || ''}</textarea>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label>Costo Total ($)</label>
            <input type="number" step="0.01" id="editOrderFinalCost" class="form-control" value="${order.finalCost || order.estimatedCost}" />
          </div>

          <div class="form-group">
            <label>Técnico Asignado</label>
            <input type="text" id="editOrderTech" class="form-control" value="${order.assignedTechnician || currentUser?.fullName || ''}" />
          </div>
        </div>

        <div style="display: flex; gap: 0.75rem; margin-top: 1rem;">
          <button type="button" id="modalCancel" class="btn-secondary" style="flex: 1;">Cerrar</button>
          <button type="submit" class="btn-primary" style="flex: 2;">
            <i class="fa-solid fa-floppy-disk"></i> Guardar Cambios
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modalDiv);
  const close = () => modalDiv.remove();
  modalDiv.querySelector('#modalClose')?.addEventListener('click', close);
  modalDiv.querySelector('#modalCancel')?.addEventListener('click', close);

  const form = modalDiv.querySelector('#orderDetailForm') as HTMLFormElement;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const updated = {
      ...order,
      status: (modalDiv.querySelector('#editOrderStatus') as HTMLSelectElement).value,
      technicalDiagnosis: (modalDiv.querySelector('#editOrderDiagnosis') as HTMLTextAreaElement).value,
      solutionDetails: (modalDiv.querySelector('#editOrderSolution') as HTMLTextAreaElement).value,
      finalCost: parseFloat((modalDiv.querySelector('#editOrderFinalCost') as HTMLInputElement).value) || 0,
      assignedTechnician: (modalDiv.querySelector('#editOrderTech') as HTMLInputElement).value,
    };

    await api.updateWorkOrder(order.id, updated);
    close();
    if (onSuccess) onSuccess();
  });
}

// ----------------------------------------------------
// 6. MÓDULO COTIZACIONES
// ----------------------------------------------------
async function renderQuotationsView(container: HTMLElement) {
  container.innerHTML = `
    <div class="animate-fade">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <div>
          <h1 style="font-size: 1.35rem; color: var(--brand-primary);">Cotizaciones</h1>
          <p style="font-size: 0.82rem; color: var(--text-muted);">Presupuestos de servicios y repuestos</p>
        </div>
        <button id="btnNewQuotation" class="btn-primary" style="padding: 0.55rem 0.95rem; font-size: 0.85rem; border-radius: 10px;">
          <i class="fa-solid fa-plus"></i> Cotizar
        </button>
      </div>

      <div id="quotationsList" style="display: flex; flex-direction: column; gap: 0.75rem;">
        <div style="text-align: center; padding: 2rem;">
          <i class="fa-solid fa-spinner fa-spin" style="font-size: 1.8rem; color: var(--brand-accent);"></i>
        </div>
      </div>
    </div>
  `;

  const listDiv = document.getElementById('quotationsList') as HTMLDivElement;

  async function loadQuotations() {
    try {
      const quots = await api.getQuotations();
      if (quots.length === 0) {
        listDiv.innerHTML = `
          <div style="text-align: center; padding: 2.5rem; background: #fff; border-radius: 16px; border: 1px dashed #cbd5e1;">
            <i class="fa-solid fa-file-invoice-dollar" style="font-size: 2.5rem; color: #94a3b8; margin-bottom: 0.5rem;"></i>
            <p style="font-weight: 700; color: var(--brand-primary);">No hay cotizaciones registradas</p>
          </div>
        `;
        return;
      }

      listDiv.innerHTML = quots.map((q: any) => `
        <div class="glow-card" style="padding: 1rem;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.4rem;">
            <div>
              <span style="font-weight: 800; font-size: 0.95rem; color: var(--brand-primary);">${q.quotationNumber}</span>
              <span class="badge ${q.status === 'Aprobada' ? 'badge-success' : q.status === 'Facturada' ? 'badge-info' : 'badge-warning'}" style="margin-left: 6px;">
                ${q.status}
              </span>
            </div>
            <h3 style="font-size: 1.15rem; color: var(--brand-primary);">$${q.total.toFixed(2)}</h3>
          </div>

          <div style="font-weight: 700; font-size: 0.88rem; color: var(--brand-primary); margin-bottom: 0.2rem;">${q.title}</div>
          <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.5rem;">
            Cliente: <b>${q.client?.fullName || 'General'}</b>
          </div>

          <div style="background: #f8fafc; padding: 0.6rem; border-radius: 8px; font-size: 0.75rem; margin-bottom: 0.6rem;">
            ${q.items.map((it: any) => `
              <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
                <span>${it.quantity}x ${it.description}</span>
                <b>$${it.subtotal.toFixed(2)}</b>
              </div>
            `).join('')}
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 0.75rem; color: var(--text-muted);">IVA (${q.taxRate}%): $${q.taxAmount.toFixed(2)}</span>
            ${q.status === 'Pendiente' ? `
              <button class="btn-primary btn-approve-quot" data-id="${q.id}" style="padding: 0.35rem 0.75rem; font-size: 0.78rem; border-radius: 8px;">
                <i class="fa-solid fa-check"></i> Aprobar
              </button>
            ` : ''}
          </div>
        </div>
      `).join('');

      listDiv.querySelectorAll('.btn-approve-quot').forEach(btn => {
        btn.addEventListener('click', async () => {
          const id = Number(btn.getAttribute('data-id'));
          await api.updateQuotationStatus(id, 'Aprobada');
          loadQuotations();
        });
      });

    } catch (e) {
      listDiv.innerHTML = '<p style="color: var(--danger); text-align:center;">Error al cargar cotizaciones.</p>';
    }
  }

  document.getElementById('btnNewQuotation')?.addEventListener('click', () => {
    openNewQuotationModal(loadQuotations);
  });

  loadQuotations();
}

// Modal Crear Cotización
async function openNewQuotationModal(onSuccess?: () => void) {
  let clients: any[] = [];
  let products: any[] = [];
  try {
    clients = await api.getClients();
    products = await api.getProducts();
  } catch (e) {}

  const modalDiv = document.createElement('div');
  modalDiv.className = 'modal-backdrop';
  modalDiv.innerHTML = `
    <div class="modal-content">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
        <h2 style="font-size: 1.2rem; color: var(--brand-primary);">
          <i class="fa-solid fa-file-invoice-dollar" style="color: var(--brand-accent);"></i> Nueva Cotización
        </h2>
        <button id="modalClose" class="btn-icon" style="width: 32px; height: 32px; border-radius: 8px;">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <form id="quotForm">
        <div class="form-group">
          <label>Cliente *</label>
          <select id="quotClient" class="form-control" required>
            <option value="">-- Seleccione Cliente --</option>
            ${clients.map(c => `<option value="${c.id}">${c.fullName}</option>`).join('')}
          </select>
        </div>

        <div class="form-group">
          <label>Título / Asunto</label>
          <input type="text" id="quotTitle" class="form-control" placeholder="Ej: Cotización Reparación Pantalla y Memoria" required />
        </div>

        <div style="margin: 1rem 0; padding-top: 0.5rem; border-top: 1px solid #e2e8f0;">
          <label style="font-size: 0.85rem; font-weight: 700; color: var(--brand-primary);">Conceptos / Repuestos</label>
          <div id="quotItemsList" style="display: flex; flex-direction: column; gap: 0.5rem; margin-top: 0.5rem;"></div>
          
          <button type="button" id="btnAddQuotItem" class="btn-secondary" style="margin-top: 0.5rem; font-size: 0.8rem; padding: 0.4rem 0.8rem; width: 100%;">
            <i class="fa-solid fa-plus"></i> Agregar Concepto
          </button>
        </div>

        <div class="form-group">
          <label>Notas / Garantía</label>
          <textarea id="quotNotes" class="form-control" rows="2" placeholder="Garantía de 90 días en mano de obra..."></textarea>
        </div>

        <div style="display: flex; gap: 0.75rem; margin-top: 1rem;">
          <button type="button" id="modalCancel" class="btn-secondary" style="flex: 1;">Cancelar</button>
          <button type="submit" class="btn-primary" style="flex: 2;">
            <i class="fa-solid fa-floppy-disk"></i> Guardar Presupuesto
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modalDiv);
  const close = () => modalDiv.remove();
  modalDiv.querySelector('#modalClose')?.addEventListener('click', close);
  modalDiv.querySelector('#modalCancel')?.addEventListener('click', close);

  const itemsList = modalDiv.querySelector('#quotItemsList') as HTMLDivElement;

  function addItemRow(desc = '', qty = 1, price = 0) {
    const row = document.createElement('div');
    row.style.display = 'grid';
    row.style.gridTemplateColumns = '2fr 1fr 1fr auto';
    row.style.gap = '0.4rem';
    row.innerHTML = `
      <input type="text" class="form-control item-desc" placeholder="Descripción" value="${desc}" required />
      <input type="number" class="form-control item-qty" placeholder="Cant" value="${qty}" min="1" required />
      <input type="number" step="0.01" class="form-control item-price" placeholder="Precio" value="${price}" required />
      <button type="button" class="btn-icon btn-del-row" style="width: 38px; height: 38px; color: var(--danger);"><i class="fa-solid fa-trash"></i></button>
    `;
    row.querySelector('.btn-del-row')?.addEventListener('click', () => row.remove());
    itemsList.appendChild(row);
  }

  addItemRow('Mano de obra y diagnóstico especializado', 1, 45.00);

  modalDiv.querySelector('#btnAddQuotItem')?.addEventListener('click', () => addItemRow());

  const form = modalDiv.querySelector('#quotForm') as HTMLFormElement;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const itemRows = itemsList.querySelectorAll('div');
    const items: any[] = [];
    itemRows.forEach(row => {
      const d = (row.querySelector('.item-desc') as HTMLInputElement)?.value;
      const q = parseInt((row.querySelector('.item-qty') as HTMLInputElement)?.value) || 1;
      const p = parseFloat((row.querySelector('.item-price') as HTMLInputElement)?.value) || 0;
      if (d) items.push({ description: d, quantity: q, unitPrice: p });
    });

    const quotData = {
      clientId: parseInt((modalDiv.querySelector('#quotClient') as HTMLSelectElement).value),
      title: (modalDiv.querySelector('#quotTitle') as HTMLInputElement).value,
      notes: (modalDiv.querySelector('#quotNotes') as HTMLTextAreaElement).value,
      items
    };

    await api.createQuotation(quotData);
    close();
    if (onSuccess) onSuccess();
  });
}

// ----------------------------------------------------
// 7. MÓDULO FACTURACIÓN
// ----------------------------------------------------
async function renderInvoicesView(container: HTMLElement) {
  container.innerHTML = `
    <div class="animate-fade">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <div>
          <h1 style="font-size: 1.35rem; color: var(--brand-primary);">Facturación & Ventas</h1>
          <p style="font-size: 0.82rem; color: var(--text-muted);">Comprobantes de pago e ingresos</p>
        </div>
        <button id="btnNewInvoice" class="btn-primary" style="padding: 0.55rem 0.95rem; font-size: 0.85rem; border-radius: 10px;">
          <i class="fa-solid fa-plus"></i> Facturar
        </button>
      </div>

      <div id="invoicesList" style="display: flex; flex-direction: column; gap: 0.75rem;">
        <div style="text-align: center; padding: 2rem;">
          <i class="fa-solid fa-spinner fa-spin" style="font-size: 1.8rem; color: var(--brand-accent);"></i>
        </div>
      </div>
    </div>
  `;

  const listDiv = document.getElementById('invoicesList') as HTMLDivElement;

  async function loadInvoices() {
    try {
      const invoices = await api.getInvoices();
      if (invoices.length === 0) {
        listDiv.innerHTML = `
          <div style="text-align: center; padding: 2.5rem; background: #fff; border-radius: 16px; border: 1px dashed #cbd5e1;">
            <i class="fa-solid fa-receipt" style="font-size: 2.5rem; color: #94a3b8; margin-bottom: 0.5rem;"></i>
            <p style="font-weight: 700; color: var(--brand-primary);">No hay facturas emitidas</p>
          </div>
        `;
        return;
      }

      listDiv.innerHTML = invoices.map((inv: any) => `
        <div class="glow-card" style="padding: 1rem;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.4rem;">
            <div>
              <span style="font-weight: 800; font-size: 0.95rem; color: var(--brand-primary);">${inv.invoiceNumber}</span>
              <span class="badge ${inv.paymentStatus === 'Pagado' ? 'badge-success' : 'badge-warning'}" style="margin-left: 6px;">
                ${inv.paymentStatus}
              </span>
            </div>
            <h3 style="font-size: 1.2rem; color: var(--brand-primary);">$${inv.total.toFixed(2)}</h3>
          </div>

          <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.5rem;">
            Cliente: <b>${inv.client?.fullName || 'General'}</b> • Pago: <b>${inv.paymentMethod}</b>
          </div>

          <div style="background: #f8fafc; padding: 0.6rem; border-radius: 8px; font-size: 0.75rem; margin-bottom: 0.6rem;">
            ${inv.items.map((it: any) => `
              <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
                <span>${it.quantity}x ${it.description}</span>
                <b>$${it.subtotal.toFixed(2)}</b>
              </div>
            `).join('')}
          </div>

          <div style="display: flex; justify-content: space-between; font-size: 0.78rem; color: var(--text-muted);">
            <span>Subtotal: $${inv.subtotal.toFixed(2)}</span>
            <span>IVA (${inv.taxRate}%): $${inv.taxAmount.toFixed(2)}</span>
          </div>
        </div>
      `).join('');

    } catch (e) {
      listDiv.innerHTML = '<p style="color: var(--danger); text-align:center;">Error al cargar facturas.</p>';
    }
  }

  document.getElementById('btnNewInvoice')?.addEventListener('click', () => {
    openNewInvoiceModal(loadInvoices);
  });

  loadInvoices();
}

// Modal Emitir Factura
async function openNewInvoiceModal(onSuccess?: () => void) {
  let clients: any[] = [];
  let products: any[] = [];
  try {
    clients = await api.getClients();
    products = await api.getProducts();
  } catch (e) {}

  const modalDiv = document.createElement('div');
  modalDiv.className = 'modal-backdrop';
  modalDiv.innerHTML = `
    <div class="modal-content">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
        <h2 style="font-size: 1.2rem; color: var(--brand-primary);">
          <i class="fa-solid fa-receipt" style="color: var(--brand-accent);"></i> Emitir Factura / Recibo
        </h2>
        <button id="modalClose" class="btn-icon" style="width: 32px; height: 32px; border-radius: 8px;">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <form id="invForm">
        <div class="form-group">
          <label>Cliente *</label>
          <select id="invClient" class="form-control" required>
            <option value="">-- Seleccione Cliente --</option>
            ${clients.map(c => `<option value="${c.id}">${c.fullName}</option>`).join('')}
          </select>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label>Método de Pago</label>
            <select id="invPayMethod" class="form-control">
              <option value="Efectivo">Efectivo</option>
              <option value="Tarjeta">Tarjeta Débito/Crédito</option>
              <option value="Transferencia">Transferencia Bancaria</option>
            </select>
          </div>

          <div class="form-group">
            <label>Estado del Pago</label>
            <select id="invPayStatus" class="form-control">
              <option value="Pagado">Pagado Total</option>
              <option value="Pendiente">Pendiente de Pago</option>
            </select>
          </div>
        </div>

        <div style="margin: 1rem 0; padding-top: 0.5rem; border-top: 1px solid #e2e8f0;">
          <label style="font-size: 0.85rem; font-weight: 700; color: var(--brand-primary);">Productos y Servicios Facturados</label>
          <div id="invItemsList" style="display: flex; flex-direction: column; gap: 0.5rem; margin-top: 0.5rem;"></div>
          
          <button type="button" id="btnAddInvItem" class="btn-secondary" style="margin-top: 0.5rem; font-size: 0.8rem; padding: 0.4rem 0.8rem; width: 100%;">
            <i class="fa-solid fa-plus"></i> Agregar Línea de Cobro
          </button>
        </div>

        <div style="display: flex; gap: 0.75rem; margin-top: 1rem;">
          <button type="button" id="modalCancel" class="btn-secondary" style="flex: 1;">Cancelar</button>
          <button type="submit" class="btn-primary" style="flex: 2;">
            <i class="fa-solid fa-receipt"></i> Emitir Factura
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modalDiv);
  const close = () => modalDiv.remove();
  modalDiv.querySelector('#modalClose')?.addEventListener('click', close);
  modalDiv.querySelector('#modalCancel')?.addEventListener('click', close);

  const itemsList = modalDiv.querySelector('#invItemsList') as HTMLDivElement;

  function addRow(desc = '', qty = 1, price = 0, prodId?: number) {
    const row = document.createElement('div');
    row.style.display = 'grid';
    row.style.gridTemplateColumns = '2fr 1fr 1fr auto';
    row.style.gap = '0.4rem';
    row.innerHTML = `
      <input type="text" class="form-control item-desc" placeholder="Concepto o repuesto" value="${desc}" required />
      <input type="number" class="form-control item-qty" placeholder="Cant" value="${qty}" min="1" required />
      <input type="number" step="0.01" class="form-control item-price" placeholder="Precio" value="${price}" required />
      <button type="button" class="btn-icon btn-del-row" style="width: 38px; height: 38px; color: var(--danger);"><i class="fa-solid fa-trash"></i></button>
    `;
    (row as any).dataset.productId = prodId || '';
    row.querySelector('.btn-del-row')?.addEventListener('click', () => row.remove());
    itemsList.appendChild(row);
  }

  if (products.length > 0) {
    addRow(products[0].name, 1, products[0].salePrice, products[0].id);
  } else {
    addRow('Servicio Mantenimiento Completo', 1, 35.00);
  }

  modalDiv.querySelector('#btnAddInvItem')?.addEventListener('click', () => addRow());

  const form = modalDiv.querySelector('#invForm') as HTMLFormElement;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const itemRows = itemsList.querySelectorAll('div');
    const items: any[] = [];
    itemRows.forEach(row => {
      const d = (row.querySelector('.item-desc') as HTMLInputElement)?.value;
      const q = parseInt((row.querySelector('.item-qty') as HTMLInputElement)?.value) || 1;
      const p = parseFloat((row.querySelector('.item-price') as HTMLInputElement)?.value) || 0;
      const pid = (row as any).dataset.productId ? parseInt((row as any).dataset.productId) : null;
      if (d) items.push({ description: d, quantity: q, unitPrice: p, productId: pid });
    });

    const invData = {
      clientId: parseInt((modalDiv.querySelector('#invClient') as HTMLSelectElement).value),
      paymentMethod: (modalDiv.querySelector('#invPayMethod') as HTMLSelectElement).value,
      paymentStatus: (modalDiv.querySelector('#invPayStatus') as HTMLSelectElement).value,
      items
    };

    await api.createInvoice(invData);
    close();
    if (onSuccess) onSuccess();
  });
}

// ----------------------------------------------------
// 8. MÓDULO CLIENTES
// ----------------------------------------------------
async function renderClientsView(container: HTMLElement) {
  container.innerHTML = `
    <div class="animate-fade">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <div>
          <h1 style="font-size: 1.35rem; color: var(--brand-primary);">Directorio de Clientes</h1>
          <p style="font-size: 0.82rem; color: var(--text-muted);">Historial de reparaciones y contactos</p>
        </div>
        <button id="btnNewClient" class="btn-primary" style="padding: 0.55rem 0.95rem; font-size: 0.85rem; border-radius: 10px;">
          <i class="fa-solid fa-user-plus"></i> Nuevo
        </button>
      </div>

      <input type="text" id="clientSearch" class="form-control" placeholder="Buscar por Nombre, Teléfono o Correo..." style="margin-bottom: 1rem;" />

      <div id="clientsList" style="display: flex; flex-direction: column; gap: 0.75rem;">
        <div style="text-align: center; padding: 2rem;">
          <i class="fa-solid fa-spinner fa-spin" style="font-size: 1.8rem; color: var(--brand-accent);"></i>
        </div>
      </div>
    </div>
  `;

  const listDiv = document.getElementById('clientsList') as HTMLDivElement;
  const searchInput = document.getElementById('clientSearch') as HTMLInputElement;

  async function loadClients() {
    try {
      const clients = await api.getClients(searchInput.value);
      if (clients.length === 0) {
        listDiv.innerHTML = `
          <div style="text-align: center; padding: 2.5rem; background: #fff; border-radius: 16px; border: 1px dashed #cbd5e1;">
            <i class="fa-solid fa-users" style="font-size: 2.5rem; color: #94a3b8; margin-bottom: 0.5rem;"></i>
            <p style="font-weight: 700; color: var(--brand-primary);">No se encontraron clientes</p>
          </div>
        `;
        return;
      }

      listDiv.innerHTML = clients.map((c: any) => `
        <div class="glow-card" style="padding: 1rem;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start;">
            <div>
              <h3 style="font-size: 1rem; color: var(--brand-primary);">${c.fullName}</h3>
              <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 2px;">
                <i class="fa-solid fa-phone" style="color: var(--brand-accent); margin-right: 4px;"></i> ${c.phone || 'Sin teléfono'}
              </div>
              <div style="font-size: 0.8rem; color: var(--text-muted);">
                <i class="fa-solid fa-envelope" style="color: var(--brand-accent); margin-right: 4px;"></i> ${c.email || 'Sin correo'}
              </div>
            </div>
            <div style="width: 36px; height: 36px; background: #eff6ff; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--brand-accent); font-weight: 800;">
              ${c.fullName.charAt(0)}
            </div>
          </div>
          ${c.notes ? `
            <div style="margin-top: 0.6rem; font-size: 0.75rem; color: var(--text-muted); background: #f8fafc; padding: 0.4rem 0.6rem; border-radius: 6px;">
              ${c.notes}
            </div>
          ` : ''}
        </div>
      `).join('');

    } catch (e) {
      listDiv.innerHTML = '<p style="color: var(--danger); text-align:center;">Error al cargar clientes.</p>';
    }
  }

  searchInput.addEventListener('input', () => loadClients());

  document.getElementById('btnNewClient')?.addEventListener('click', () => {
    openNewClientModal(loadClients);
  });

  loadClients();
}

// Modal Nuevo Cliente
function openNewClientModal(onSuccess?: () => void) {
  const modalDiv = document.createElement('div');
  modalDiv.className = 'modal-backdrop';
  modalDiv.innerHTML = `
    <div class="modal-content">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
        <h2 style="font-size: 1.2rem; color: var(--brand-primary);">
          <i class="fa-solid fa-user-plus" style="color: var(--brand-accent);"></i> Registrar Cliente
        </h2>
        <button id="modalClose" class="btn-icon" style="width: 32px; height: 32px; border-radius: 8px;">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <form id="clientForm">
        <div class="form-group">
          <label>Nombre Completo *</label>
          <input type="text" id="cliName" class="form-control" placeholder="Ej: Juan Pérez" required />
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label>Teléfono / WhatsApp</label>
            <input type="text" id="cliPhone" class="form-control" placeholder="+52 55 1234 5678" />
          </div>

          <div class="form-group">
            <label>Cédula / DNI</label>
            <input type="text" id="cliDni" class="form-control" placeholder="Identificación" />
          </div>
        </div>

        <div class="form-group">
          <label>Correo Electrónico</label>
          <input type="email" id="cliEmail" class="form-control" placeholder="cliente@correo.com" />
        </div>

        <div class="form-group">
          <label>Dirección</label>
          <input type="text" id="cliAddress" class="form-control" placeholder="Calle, Número, Colonia" />
        </div>

        <div class="form-group">
          <label>Notas del Cliente</label>
          <textarea id="cliNotes" class="form-control" rows="2" placeholder="Preferencias o notas"></textarea>
        </div>

        <div style="display: flex; gap: 0.75rem; margin-top: 1rem;">
          <button type="button" id="modalCancel" class="btn-secondary" style="flex: 1;">Cancelar</button>
          <button type="submit" class="btn-primary" style="flex: 2;">
            <i class="fa-solid fa-floppy-disk"></i> Guardar Cliente
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modalDiv);
  const close = () => modalDiv.remove();
  modalDiv.querySelector('#modalClose')?.addEventListener('click', close);
  modalDiv.querySelector('#modalCancel')?.addEventListener('click', close);

  const form = modalDiv.querySelector('#clientForm') as HTMLFormElement;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const clientData = {
      fullName: (modalDiv.querySelector('#cliName') as HTMLInputElement).value,
      phone: (modalDiv.querySelector('#cliPhone') as HTMLInputElement).value,
      identification: (modalDiv.querySelector('#cliDni') as HTMLInputElement).value,
      email: (modalDiv.querySelector('#cliEmail') as HTMLInputElement).value,
      address: (modalDiv.querySelector('#cliAddress') as HTMLInputElement).value,
      notes: (modalDiv.querySelector('#cliNotes') as HTMLTextAreaElement).value,
    };

    await api.createClient(clientData);
    close();
    if (onSuccess) onSuccess();
  });
}

// ----------------------------------------------------
// 9. MÓDULO ADMINISTRADOR DE USUARIOS Y PERMISOS
// ----------------------------------------------------
async function renderUsersView(container: HTMLElement) {
  container.innerHTML = `
    <div class="animate-fade">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <div>
          <h1 style="font-size: 1.35rem; color: var(--brand-primary);">Gestión de Usuarios</h1>
          <p style="font-size: 0.82rem; color: var(--text-muted);">Asignación de roles y control de permisos</p>
        </div>
        <button id="btnNewUser" class="btn-primary" style="padding: 0.55rem 0.95rem; font-size: 0.85rem; border-radius: 10px;">
          <i class="fa-solid fa-user-shield"></i> Nuevo
        </button>
      </div>

      <div id="usersList" style="display: flex; flex-direction: column; gap: 0.75rem;">
        <div style="text-align: center; padding: 2rem;">
          <i class="fa-solid fa-spinner fa-spin" style="font-size: 1.8rem; color: var(--brand-accent);"></i>
        </div>
      </div>
    </div>
  `;

  const listDiv = document.getElementById('usersList') as HTMLDivElement;

  async function loadUsers() {
    try {
      const users = await api.getUsers();
      listDiv.innerHTML = users.map((u: any) => `
        <div class="glow-card" style="padding: 1rem;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
            <div>
              <div style="display: flex; align-items: center; gap: 6px;">
                <h3 style="font-size: 1rem; color: var(--brand-primary);">${u.fullName}</h3>
                <span class="badge ${u.role === 'Admin' ? 'badge-danger' : u.role === 'Tecnico' ? 'badge-info' : 'badge-warning'}">
                  ${u.role}
                </span>
              </div>
              <div style="font-size: 0.8rem; color: var(--text-muted);">${u.email}</div>
            </div>

            <button class="btn-secondary btn-edit-user" data-id="${u.id}" style="padding: 0.35rem 0.75rem; font-size: 0.75rem; border-radius: 8px;">
              <i class="fa-solid fa-sliders"></i> Permisos
            </button>
          </div>

          <!-- Matriz de permisos activos -->
          <div style="display: flex; flex-wrap: wrap; gap: 0.35rem; margin-top: 0.5rem; padding-top: 0.5rem; border-top: 1px solid #f1f5f9; font-size: 0.7rem;">
            <span class="badge ${u.canManageInventory ? 'badge-success' : 'badge-danger'}">📦 Inventario: ${u.canManageInventory ? 'SI' : 'NO'}</span>
            <span class="badge ${u.canAdjustStock ? 'badge-success' : 'badge-danger'}">🔄 Stock +/-: ${u.canAdjustStock ? 'SI' : 'NO'}</span>
            <span class="badge ${u.canManageWorkOrders ? 'badge-success' : 'badge-danger'}">🔧 Órdenes: ${u.canManageWorkOrders ? 'SI' : 'NO'}</span>
            <span class="badge ${u.canManageInvoices ? 'badge-success' : 'badge-danger'}">🧾 Facturación: ${u.canManageInvoices ? 'SI' : 'NO'}</span>
            <span class="badge ${u.canManageUsers ? 'badge-success' : 'badge-danger'}">🛡️ Admin: ${u.canManageUsers ? 'SI' : 'NO'}</span>
          </div>
        </div>
      `).join('');

      listDiv.querySelectorAll('.btn-edit-user').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = Number(btn.getAttribute('data-id'));
          const user = users.find((item: any) => item.id === id);
          if (user) openEditUserModal(user, loadUsers);
        });
      });

    } catch (e) {
      listDiv.innerHTML = '<p style="color: var(--danger); text-align:center;">Error al cargar usuarios.</p>';
    }
  }

  document.getElementById('btnNewUser')?.addEventListener('click', () => {
    openNewUserModal(loadUsers);
  });

  loadUsers();
}

// Modal Crear Usuario
function openNewUserModal(onSuccess?: () => void) {
  const modalDiv = document.createElement('div');
  modalDiv.className = 'modal-backdrop';
  modalDiv.innerHTML = `
    <div class="modal-content">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
        <h2 style="font-size: 1.2rem; color: var(--brand-primary);">
          <i class="fa-solid fa-user-shield" style="color: var(--brand-accent);"></i> Crear Usuario
        </h2>
        <button id="modalClose" class="btn-icon" style="width: 32px; height: 32px; border-radius: 8px;">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <form id="userForm">
        <div class="form-group">
          <label>Nombre y Apellido *</label>
          <input type="text" id="uFullName" class="form-control" placeholder="Ej: Mario Ramos" required />
        </div>

        <div class="form-group">
          <label>Correo Electrónico *</label>
          <input type="email" id="uEmail" class="form-control" placeholder="mario@gestix.com" required />
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label>Contraseña *</label>
            <input type="password" id="uPass" class="form-control" placeholder="••••••••" required />
          </div>

          <div class="form-group">
            <label>Rol Principal</label>
            <select id="uRole" class="form-control">
              <option value="Tecnico">Técnico de Taller</option>
              <option value="Recepcionista">Recepcionista / Mostrador</option>
              <option value="Facturacion">Facturación / Cobranza</option>
              <option value="Admin">Administrador Total</option>
            </select>
          </div>
        </div>

        <div style="margin: 1rem 0; padding-top: 0.5rem; border-top: 1px solid #e2e8f0;">
          <label style="font-size: 0.85rem; font-weight: 700; color: var(--brand-primary); margin-bottom: 0.5rem; display: block;">Asignación de Permisos Granulares</label>
          
          <div style="display: flex; flex-direction: column; gap: 0.5rem;">
            <label style="font-size: 0.85rem; display: flex; align-items: center; gap: 8px;">
              <input type="checkbox" id="permInv" checked /> Gestionar Inventario (Crear/Editar Repuestos)
            </label>
            <label style="font-size: 0.85rem; display: flex; align-items: center; gap: 8px;">
              <input type="checkbox" id="permStock" checked /> Ajustar Stock (+ / - Entrada y Salida)
            </label>
            <label style="font-size: 0.85rem; display: flex; align-items: center; gap: 8px;">
              <input type="checkbox" id="permOrders" checked /> Recepción de Equipos y Órdenes
            </label>
            <label style="font-size: 0.85rem; display: flex; align-items: center; gap: 8px;">
              <input type="checkbox" id="permQuot" checked /> Crear y Gestionar Cotizaciones
            </label>
            <label style="font-size: 0.85rem; display: flex; align-items: center; gap: 8px;">
              <input type="checkbox" id="permInvcs" checked /> Emitir Facturas y Cobranzas
            </label>
            <label style="font-size: 0.85rem; display: flex; align-items: center; gap: 8px;">
              <input type="checkbox" id="permClients" checked /> Directorio de Clientes
            </label>
            <label style="font-size: 0.85rem; display: flex; align-items: center; gap: 8px; color: var(--danger); font-weight: 700;">
              <input type="checkbox" id="permUsers" /> Administrar Usuarios y Seguridad (Admin)
            </label>
          </div>
        </div>

        <div id="uError" style="color: var(--danger); font-size: 0.85rem; margin-bottom: 0.8rem; display: none; background: #fee2e2; padding: 0.6rem; border-radius: 8px;"></div>

        <div style="display: flex; gap: 0.75rem; margin-top: 1rem;">
          <button type="button" id="modalCancel" class="btn-secondary" style="flex: 1;">Cancelar</button>
          <button type="submit" class="btn-primary" style="flex: 2;">
            <i class="fa-solid fa-floppy-disk"></i> Crear Usuario
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modalDiv);
  const close = () => modalDiv.remove();
  modalDiv.querySelector('#modalClose')?.addEventListener('click', close);
  modalDiv.querySelector('#modalCancel')?.addEventListener('click', close);

  const form = modalDiv.querySelector('#userForm') as HTMLFormElement;
  const errDiv = modalDiv.querySelector('#uError') as HTMLDivElement;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errDiv.style.display = 'none';

    const userData = {
      fullName: (modalDiv.querySelector('#uFullName') as HTMLInputElement).value,
      email: (modalDiv.querySelector('#uEmail') as HTMLInputElement).value,
      password: (modalDiv.querySelector('#uPass') as HTMLInputElement).value,
      role: (modalDiv.querySelector('#uRole') as HTMLSelectElement).value,
      canManageInventory: (modalDiv.querySelector('#permInv') as HTMLInputElement).checked,
      canAdjustStock: (modalDiv.querySelector('#permStock') as HTMLInputElement).checked,
      canManageWorkOrders: (modalDiv.querySelector('#permOrders') as HTMLInputElement).checked,
      canManageQuotations: (modalDiv.querySelector('#permQuot') as HTMLInputElement).checked,
      canManageInvoices: (modalDiv.querySelector('#permInvcs') as HTMLInputElement).checked,
      canManageClients: (modalDiv.querySelector('#permClients') as HTMLInputElement).checked,
      canManageUsers: (modalDiv.querySelector('#permUsers') as HTMLInputElement).checked,
    };

    try {
      await api.createUser(userData);
      close();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      errDiv.innerText = err.message || 'Error al registrar usuario.';
      errDiv.style.display = 'block';
    }
  });
}

// Modal Editar Usuario y Asignar/Quitar Permisos
function openEditUserModal(user: any, onSuccess?: () => void) {
  const modalDiv = document.createElement('div');
  modalDiv.className = 'modal-backdrop';
  modalDiv.innerHTML = `
    <div class="modal-content">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
        <div>
          <h2 style="font-size: 1.2rem; color: var(--brand-primary);">Permisos y Rol</h2>
          <span style="font-size: 0.8rem; color: var(--text-muted);">${user.fullName} (${user.email})</span>
        </div>
        <button id="modalClose" class="btn-icon" style="width: 32px; height: 32px; border-radius: 8px;">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <form id="editUserForm">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label>Rol</label>
            <select id="editURole" class="form-control">
              <option value="Tecnico" ${user.role === 'Tecnico' ? 'selected' : ''}>Técnico</option>
              <option value="Recepcionista" ${user.role === 'Recepcionista' ? 'selected' : ''}>Recepcionista</option>
              <option value="Facturacion" ${user.role === 'Facturacion' ? 'selected' : ''}>Facturación</option>
              <option value="Admin" ${user.role === 'Admin' ? 'selected' : ''}>Admin</option>
            </select>
          </div>

          <div class="form-group">
            <label>Estado</label>
            <select id="editUActive" class="form-control">
              <option value="true" ${user.isActive ? 'selected' : ''}>Activo</option>
              <option value="false" ${!user.isActive ? 'selected' : ''}>Deshabilitado</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>Cambiar Contraseña (Opcional)</label>
          <input type="password" id="editUPass" class="form-control" placeholder="Dejar en blanco para mantener actual" />
        </div>

        <div style="margin: 1rem 0; padding-top: 0.5rem; border-top: 1px solid #e2e8f0;">
          <label style="font-size: 0.85rem; font-weight: 700; color: var(--brand-primary); margin-bottom: 0.5rem; display: block;">Asignar o Quitar Permisos</label>
          
          <div style="display: flex; flex-direction: column; gap: 0.5rem;">
            <label style="font-size: 0.85rem; display: flex; align-items: center; gap: 8px;">
              <input type="checkbox" id="ePermInv" ${user.canManageInventory ? 'checked' : ''} /> Modificar Inventario
            </label>
            <label style="font-size: 0.85rem; display: flex; align-items: center; gap: 8px;">
              <input type="checkbox" id="ePermStock" ${user.canAdjustStock ? 'checked' : ''} /> Ajustar Stock (+ / -)
            </label>
            <label style="font-size: 0.85rem; display: flex; align-items: center; gap: 8px;">
              <input type="checkbox" id="ePermOrders" ${user.canManageWorkOrders ? 'checked' : ''} /> Recepción y Reparaciones
            </label>
            <label style="font-size: 0.85rem; display: flex; align-items: center; gap: 8px;">
              <input type="checkbox" id="ePermQuot" ${user.canManageQuotations ? 'checked' : ''} /> Gestionar Cotizaciones
            </label>
            <label style="font-size: 0.85rem; display: flex; align-items: center; gap: 8px;">
              <input type="checkbox" id="ePermInvcs" ${user.canManageInvoices ? 'checked' : ''} /> Facturar y Cobrar
            </label>
            <label style="font-size: 0.85rem; display: flex; align-items: center; gap: 8px;">
              <input type="checkbox" id="ePermClients" ${user.canManageClients ? 'checked' : ''} /> Modificar Clientes
            </label>
            <label style="font-size: 0.85rem; display: flex; align-items: center; gap: 8px; color: var(--danger); font-weight: 700;">
              <input type="checkbox" id="ePermUsers" ${user.canManageUsers ? 'checked' : ''} /> Gestionar Otros Usuarios y Permisos
            </label>
          </div>
        </div>

        <div style="display: flex; gap: 0.75rem; margin-top: 1rem;">
          ${user.email !== 'admin@gestix.com' ? `
            <button type="button" id="btnDelUser" class="btn-secondary" style="color: var(--danger); border-color: #fee2e2;">
              <i class="fa-solid fa-trash"></i>
            </button>
          ` : ''}
          <button type="submit" class="btn-primary" style="flex: 1;">
            <i class="fa-solid fa-check"></i> Actualizar Permisos
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modalDiv);
  const close = () => modalDiv.remove();
  modalDiv.querySelector('#modalClose')?.addEventListener('click', close);

  modalDiv.querySelector('#btnDelUser')?.addEventListener('click', async () => {
    if (confirm(`¿Eliminar al usuario ${user.fullName}?`)) {
      await api.deleteUser(user.id);
      close();
      if (onSuccess) onSuccess();
    }
  });

  const form = modalDiv.querySelector('#editUserForm') as HTMLFormElement;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const updatedUser = {
      fullName: user.fullName,
      email: user.email,
      role: (modalDiv.querySelector('#editURole') as HTMLSelectElement).value,
      isActive: (modalDiv.querySelector('#editUActive') as HTMLSelectElement).value === 'true',
      password: (modalDiv.querySelector('#editUPass') as HTMLInputElement).value || null,
      canManageInventory: (modalDiv.querySelector('#ePermInv') as HTMLInputElement).checked,
      canAdjustStock: (modalDiv.querySelector('#ePermStock') as HTMLInputElement).checked,
      canManageWorkOrders: (modalDiv.querySelector('#ePermOrders') as HTMLInputElement).checked,
      canManageQuotations: (modalDiv.querySelector('#ePermQuot') as HTMLInputElement).checked,
      canManageInvoices: (modalDiv.querySelector('#ePermInvcs') as HTMLInputElement).checked,
      canManageClients: (modalDiv.querySelector('#ePermClients') as HTMLInputElement).checked,
      canManageUsers: (modalDiv.querySelector('#ePermUsers') as HTMLInputElement).checked,
    };

    await api.updateUser(user.id, updatedUser);
    close();
    if (onSuccess) onSuccess();
  });
}

// ----------------------------------------------------
// Helpers de UI
// ----------------------------------------------------
function getStatusBadgeClass(status: string) {
  switch (status) {
    case 'Recibido': return 'badge-info';
    case 'Diagnostico': return 'badge-purple';
    case 'Presupuestado': return 'badge-warning';
    case 'EnReparacion': return 'badge-cyan';
    case 'Listo': return 'badge-success';
    case 'Entregado': return 'badge-success';
    case 'Cancelado': return 'badge-danger';
    default: return 'badge-info';
  }
}

// Iniciar aplicación
document.addEventListener('DOMContentLoaded', initApp);
