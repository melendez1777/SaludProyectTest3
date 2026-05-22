/**
 * ============================================================
 * MEDITRACK PRO — script.js
 * Sistema de Gestión de Salud Estudiantil
 * Versión: 2.0.0
 *
 * ARQUITECTURA:
 * - Módulos separados por responsabilidad
 * - Datos simulados con arrays JSON (fácil migración a API)
 * - LocalStorage para persistencia temporal
 * - Preparado para fetch() y APIs REST
 *
 * CÓMO CONECTAR AL BACKEND:
 * 1. Reemplazar funciones getData/saveData por fetch()
 * 2. Agregar JWT token en headers de Authorization
 * 3. Configurar API_BASE_URL con la URL de tu servidor
 *
 * TECNOLOGÍAS PREPARADAS:
 * - Node.js + Express
 * - PHP / Laravel
 * - MySQL / PostgreSQL
 * - JWT Authentication
 * ============================================================
 */

'use strict';

/* ══════════════════════════════════════════════════════════
   CONFIGURACIÓN GLOBAL
   TODO: Cambiar API_BASE_URL a tu servidor real
══════════════════════════════════════════════════════════ */
const CONFIG = {
  // TODO: Reemplazar con la URL de tu backend
  // Ejemplo Node.js:   'http://localhost:3000/api'
  // Ejemplo Laravel:   'http://localhost:8000/api'
  // Ejemplo Python:    'http://localhost:5000/api'
  API_BASE_URL: 'http://localhost:3000/api',

  // TODO: Cargar desde variables de entorno o localStorage después del login
  AUTH_TOKEN: localStorage.getItem('meditrack_token') || null,

  // Umbrales de stock (configurables desde la UI)
  STOCK_CRITICO: parseInt(localStorage.getItem('cfg_stock_critico')) || 5,
  STOCK_BAJO:    parseInt(localStorage.getItem('cfg_stock_bajo'))    || 15,

  // Paginación
  ITEMS_PER_PAGE: 8,

  // Nombre de la clave en localStorage para medicamentos
  LS_KEY_MEDS: 'meditrack_medicamentos',
  LS_KEY_USER: 'meditrack_user',
};


/* ══════════════════════════════════════════════════════════
   DATOS DE MUESTRA (SEED DATA)
   Simula lo que devolvería el backend.
   TODO: Reemplazar por fetch(`${CONFIG.API_BASE_URL}/medicamentos`)
══════════════════════════════════════════════════════════ */
const SEED_MEDICAMENTOS = [
  { id: 1,  nombre: 'Paracetamol 500mg',      codigo: 'MED-001', categoria: 'analgésico',       stock: 120, stockMin: 20, precio: 0.30, vencimiento: '2026-08-15', proveedor: 'Farmacéutica Andina', descripcion: 'Analgésico y antipirético de uso común.' },
  { id: 2,  nombre: 'Ibuprofeno 400mg',        codigo: 'MED-002', categoria: 'antiinflamatorio', stock: 85,  stockMin: 15, precio: 0.45, vencimiento: '2026-05-20', proveedor: 'Pfizer Perú',          descripcion: 'AINE para inflamación y dolor moderado.' },
  { id: 3,  nombre: 'Amoxicilina 500mg',       codigo: 'MED-003', categoria: 'antibiótico',      stock: 8,   stockMin: 10, precio: 1.20, vencimiento: '2025-11-30', proveedor: 'GSK Perú',             descripcion: 'Antibiótico de amplio espectro betalactámico.' },
  { id: 4,  nombre: 'Loratadina 10mg',         codigo: 'MED-004', categoria: 'antihistamínico',  stock: 4,   stockMin: 10, precio: 0.60, vencimiento: '2026-03-10', proveedor: 'Bayer Perú',           descripcion: 'Antihistamínico no sedante para alergias.' },
  { id: 5,  nombre: 'Complejo B',              codigo: 'MED-005', categoria: 'vitamina',         stock: 200, stockMin: 30, precio: 0.25, vencimiento: '2027-01-01', proveedor: 'Vitamax S.A.',         descripcion: 'Suplemento vitamínico del grupo B.' },
  { id: 6,  nombre: 'Omeprazol 20mg',          codigo: 'MED-006', categoria: 'otro',             stock: 60,  stockMin: 20, precio: 0.80, vencimiento: '2026-09-30', proveedor: 'AstraZeneca',          descripcion: 'Inhibidor de la bomba de protones.' },
  { id: 7,  nombre: 'Diclofenaco 50mg',        codigo: 'MED-007', categoria: 'antiinflamatorio', stock: 3,   stockMin: 15, precio: 0.35, vencimiento: '2025-12-15', proveedor: 'Farmacéutica Andina', descripcion: 'AINE para dolores musculares y articulares.' },
  { id: 8,  nombre: 'Vitamina C 500mg',        codigo: 'MED-008', categoria: 'vitamina',         stock: 150, stockMin: 25, precio: 0.20, vencimiento: '2027-06-01', proveedor: 'Vitamax S.A.',         descripcion: 'Suplemento de ácido ascórbico.' },
  { id: 9,  nombre: 'Azitromicina 500mg',      codigo: 'MED-009', categoria: 'antibiótico',      stock: 25,  stockMin: 10, precio: 2.50, vencimiento: '2026-04-22', proveedor: 'GSK Perú',             descripcion: 'Antibiótico macrólido de espectro amplio.' },
  { id: 10, nombre: 'Dexametasona 4mg',        codigo: 'MED-010', categoria: 'antiinflamatorio', stock: 18,  stockMin: 10, precio: 1.10, vencimiento: '2026-07-18', proveedor: 'Farmex Perú',          descripcion: 'Corticoesteroide para procesos inflamatorios.' },
  { id: 11, nombre: 'Metamizol 500mg',         codigo: 'MED-011', categoria: 'analgésico',       stock: 11,  stockMin: 20, precio: 0.40, vencimiento: '2026-02-28', proveedor: 'Farmacéutica Andina', descripcion: 'Analgésico y antitérmico de acción rápida.' },
  { id: 12, nombre: 'Salbutamol Inhalador',    codigo: 'MED-012', categoria: 'otro',             stock: 7,   stockMin: 5,  precio: 8.50, vencimiento: '2026-10-10', proveedor: 'Bayer Perú',           descripcion: 'Broncodilatador para asma y EPOC.' },
];

const SEED_ACTIVIDAD = [
  { tipo: 'atencion',   texto: 'Atención a <strong>Estudiante #A-2045</strong>', tiempo: 'Hace 5 min',   color: 'blue' },
  { tipo: 'stock',      texto: 'Stock actualizado: <strong>Paracetamol 500mg</strong>', tiempo: 'Hace 12 min',  color: 'green' },
  { tipo: 'alerta',     texto: 'Alerta generada: <strong>Loratadina 10mg</strong> en nivel crítico', tiempo: 'Hace 25 min',  color: 'red' },
  { tipo: 'registro',   texto: 'Nuevo paciente registrado <strong>#E-3412</strong>', tiempo: 'Hace 40 min',  color: 'teal' },
  { tipo: 'atencion',   texto: 'Consulta finalizada: <strong>Estudiante #A-1988</strong>', tiempo: 'Hace 1h', color: 'blue' },
];

const SEED_DIAGNOSTICOS = [
  { causa: 'Cefalea / Migraña',       total: 87, icono: 'fas fa-head-side-virus' },
  { causa: 'Dolor abdominal',          total: 64, icono: 'fas fa-stomach' },
  { causa: 'Infección respiratoria',   total: 58, icono: 'fas fa-lungs' },
  { causa: 'Alergia cutánea',          total: 43, icono: 'fas fa-allergies' },
  { causa: 'Dolor muscular',           total: 39, icono: 'fas fa-person-walking' },
  { causa: 'Malestar general',         total: 31, icono: 'fas fa-temperature-high' },
];


/* ══════════════════════════════════════════════════════════
   ESTADO GLOBAL DE LA APLICACIÓN
══════════════════════════════════════════════════════════ */
const AppState = {
  user:             null,
  medicamentos:     [],       // Array principal de medicamentos
  filteredMeds:     [],       // Resultado de filtros aplicados
  currentSection:   'dashboard',
  currentPage:      1,
  totalPages:       1,
  editingMedId:     null,     // null = crear, number = editar
  deletingMedId:    null,
  sortField:        'id',
  sortDir:          'asc',
  chartsInitialized: {},      // Para evitar reinicializar Chart.js
};


/* ══════════════════════════════════════════════════════════
   MÓDULO: API LAYER
   Aquí irán todas las llamadas al backend real.
   Por ahora usa localStorage / arrays como fallback.
══════════════════════════════════════════════════════════ */
const API = {

  /**
   * TODO: Reemplazar por fetch real al backend.
   *
   * Ejemplo con Node.js/Express:
   * const res = await fetch(`${CONFIG.API_BASE_URL}/medicamentos`, {
   *   headers: { 'Authorization': `Bearer ${CONFIG.AUTH_TOKEN}` }
   * });
   * return await res.json();
   */
  async getMedicamentos() {
    // ZONA PREPARADA PARA FETCH()
    // return await fetchAPI('/medicamentos');
    const stored = localStorage.getItem(CONFIG.LS_KEY_MEDS);
    if (stored) return JSON.parse(stored);
    // Primera carga: usar seed data
    localStorage.setItem(CONFIG.LS_KEY_MEDS, JSON.stringify(SEED_MEDICAMENTOS));
    return SEED_MEDICAMENTOS;
  },

  /**
   * TODO: POST /api/medicamentos
   * Enviar datos del nuevo medicamento al backend.
   */
  async createMedicamento(data) {
    // ZONA PREPARADA PARA FETCH()
    // return await fetchAPI('/medicamentos', 'POST', data);
    const meds = JSON.parse(localStorage.getItem(CONFIG.LS_KEY_MEDS) || '[]');
    const newMed = { ...data, id: Date.now() };
    meds.push(newMed);
    localStorage.setItem(CONFIG.LS_KEY_MEDS, JSON.stringify(meds));
    return newMed;
  },

  /**
   * TODO: PUT /api/medicamentos/:id
   * Actualizar medicamento existente en el servidor.
   */
  async updateMedicamento(id, data) {
    // ZONA PREPARADA PARA FETCH()
    // return await fetchAPI(`/medicamentos/${id}`, 'PUT', data);
    const meds = JSON.parse(localStorage.getItem(CONFIG.LS_KEY_MEDS) || '[]');
    const idx = meds.findIndex(m => m.id === id);
    if (idx === -1) throw new Error('Medicamento no encontrado');
    meds[idx] = { ...meds[idx], ...data };
    localStorage.setItem(CONFIG.LS_KEY_MEDS, JSON.stringify(meds));
    return meds[idx];
  },

  /**
   * TODO: DELETE /api/medicamentos/:id
   * Eliminar medicamento del servidor (soft delete recomendado).
   */
  async deleteMedicamento(id) {
    // ZONA PREPARADA PARA FETCH()
    // return await fetchAPI(`/medicamentos/${id}`, 'DELETE');
    const meds = JSON.parse(localStorage.getItem(CONFIG.LS_KEY_MEDS) || '[]');
    const filtered = meds.filter(m => m.id !== id);
    localStorage.setItem(CONFIG.LS_KEY_MEDS, JSON.stringify(filtered));
    return true;
  },

  /**
   * TODO: POST /api/auth/login
   * Enviar credenciales y recibir JWT token.
   */
  async login(email, password) {
    // ZONA PREPARADA PARA FETCH()
    // const res = await fetch(`${CONFIG.API_BASE_URL}/auth/login`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ email, password })
    // });
    // const data = await res.json();
    // if (!res.ok) throw new Error(data.message);
    // localStorage.setItem('meditrack_token', data.token);
    // return data.user;

    // Simulación de login para demo
    if (email === 'admin@meditrack.edu' && password === 'admin123') {
      return { id: 1, nombre: 'Dr. Admin García', email, rol: 'Administrador' };
    }
    throw new Error('Credenciales incorrectas. Usa admin@meditrack.edu / admin123');
  },
};

/**
 * Helper genérico para llamadas fetch al backend.
 * TODO: Usar esta función una vez que el backend esté listo.
 * Aquí conectar MySQL / PostgreSQL a través de tu ORM.
 */
async function fetchAPI(endpoint, method = 'GET', body = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (CONFIG.AUTH_TOKEN) headers['Authorization'] = `Bearer ${CONFIG.AUTH_TOKEN}`;
  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${CONFIG.API_BASE_URL}${endpoint}`, opts);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error ${res.status}`);
  }
  return res.json();
}

/**
 * TODO: Verificar si la API del backend está activa.
 * Endpoint de health check: GET /api/health
 */
async function checkApiStatus() {
  try {
    const res = await fetch(`${CONFIG.API_BASE_URL}/health`, { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      document.querySelector('.status-dot').classList.replace('offline', 'online');
      document.querySelector('.status-text').textContent = 'API: Conectada';
      showToast('✅ Conexión con el backend exitosa', 'success');
    }
  } catch {
    showToast('⚠️ Backend no disponible. Usando datos locales.', 'warning');
  }
}


/* ══════════════════════════════════════════════════════════
   MÓDULO: AUTENTICACIÓN
══════════════════════════════════════════════════════════ */
const Auth = {
  async init() {
    const savedUser = localStorage.getItem(CONFIG.LS_KEY_USER);
    if (savedUser) {
      AppState.user = JSON.parse(savedUser);
      this.showApp();
    }
  },

  async handleLogin() {
    const email    = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const btn      = document.getElementById('btn-login');

    if (!email || !password) { showToast('Por favor completa todos los campos.', 'warning'); return; }

    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verificando...';
    btn.disabled = true;

    try {
      const user = await API.login(email, password);
      AppState.user = user;
      if (document.getElementById('remember-me').checked) {
        localStorage.setItem(CONFIG.LS_KEY_USER, JSON.stringify(user));
      }
      this.showApp();
      showToast(`¡Bienvenido, ${user.nombre}!`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      btn.innerHTML = '<span>Ingresar al Sistema</span><i class="fas fa-arrow-right"></i>';
      btn.disabled = false;
    }
  },

  async handleRegister() {
    const nombre   = document.getElementById('reg-nombre').value.trim();
    const email    = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const rol      = document.getElementById('reg-rol').value;

    if (!nombre || !email || !password) { showToast('Completa todos los campos requeridos.', 'warning'); return; }
    if (password.length < 8) { showToast('La contraseña debe tener al menos 8 caracteres.', 'warning'); return; }

    // TODO: Llamar API.register(nombre, email, password, rol)
    // Conectar con POST /api/auth/register → insertar usuario en MySQL/PostgreSQL
    showToast('Cuenta creada en demo. Conecta el backend para persistir el registro.', 'info');
    setTimeout(() => {
      document.querySelector('[data-tab="login"]').click();
      document.getElementById('login-email').value = email;
    }, 1500);
  },

  showApp() {
    document.getElementById('auth-modal').classList.remove('active');
    document.getElementById('app-wrapper').classList.remove('hidden');
    // Actualizar UI con datos del usuario
    if (AppState.user) {
      document.getElementById('sidebar-user-name').textContent = AppState.user.nombre || 'Usuario';
      document.getElementById('sidebar-user-role').textContent = AppState.user.rol || 'Usuario';
    }
    App.init();
  },

  logout() {
    localStorage.removeItem(CONFIG.LS_KEY_USER);
    localStorage.removeItem('meditrack_token');
    AppState.user = null;
    document.getElementById('auth-modal').classList.add('active');
    document.getElementById('app-wrapper').classList.add('hidden');
    showToast('Sesión cerrada correctamente.', 'info');
  }
};


/* ══════════════════════════════════════════════════════════
   MÓDULO: APLICACIÓN PRINCIPAL
══════════════════════════════════════════════════════════ */
const App = {
  async init() {
    await Inventario.loadMedicamentos();
    Dashboard.render();
    Reportes.renderCharts();
    Alertas.render();
    updateKPIs();
    updateBadges();
  }
};


/* ══════════════════════════════════════════════════════════
   MÓDULO: INVENTARIO / CRUD DE MEDICAMENTOS
══════════════════════════════════════════════════════════ */
const Inventario = {

  async loadMedicamentos() {
    // TODO: Zona preparada para fetch() — Aquí conectar API
    // GET /api/medicamentos → retorna array de medicamentos desde MySQL
    AppState.medicamentos = await API.getMedicamentos();
    AppState.filteredMeds = [...AppState.medicamentos];
    this.renderAll();
  },

  renderAll() {
    this.renderCards();
    this.renderTable();
    this.renderPagination();
    updateKPIs();
  },

  // Renderizar tarjetas de medicamentos
  renderCards() {
    const grid = document.getElementById('med-cards-grid');
    const start = (AppState.currentPage - 1) * CONFIG.ITEMS_PER_PAGE;
    const page  = AppState.filteredMeds.slice(start, start + CONFIG.ITEMS_PER_PAGE);

    if (!AppState.filteredMeds.length) {
      grid.innerHTML = '<div class="empty-state"><i class="fas fa-box-open"></i><br/>No se encontraron medicamentos.</div>';
      return;
    }

    grid.innerHTML = page.map(m => {
      const estado   = getEstado(m);
      const pct      = Math.min(100, Math.round((m.stock / (m.stockMin * 5)) * 100));
      const catIcons = { analgésico:'fa-tablets', antibiótico:'fa-capsules', antiinflamatorio:'fa-pills', antihistamínico:'fa-wind', vitamina:'fa-leaf', otro:'fa-box' };
      return `
        <div class="med-card" data-id="${m.id}">
          <div class="med-card-top">
            <div class="med-card-icon"><i class="fas ${catIcons[m.categoria] || 'fa-pills'}"></i></div>
            <span class="status-pill ${estado}">${capitalize(estado)}</span>
          </div>
          <div>
            <p class="med-card-name">${m.nombre}</p>
            <p class="med-card-cat">${capitalize(m.categoria)} · ${m.codigo}</p>
          </div>
          <div class="progress-bar"><div class="progress-fill ${estado}" style="width:${pct}%"></div></div>
          <div class="med-card-stock">
            <div>
              <span class="med-stock-number">${m.stock}</span>
              <span style="font-size:0.75rem;color:var(--text-muted)"> uds.</span>
            </div>
            <div class="med-card-actions">
              <button class="btn-icon view"   onclick="Inventario.viewMed(${m.id})"   title="Ver detalle"><i class="fas fa-eye"></i></button>
              <button class="btn-icon edit"   onclick="Inventario.openEdit(${m.id})"  title="Editar"><i class="fas fa-pen"></i></button>
              <button class="btn-icon delete" onclick="Inventario.openDelete(${m.id})" title="Eliminar"><i class="fas fa-trash"></i></button>
            </div>
          </div>
          <div style="font-size:0.73rem;color:var(--text-muted);">Vence: ${formatDate(m.vencimiento)}</div>
        </div>`;
    }).join('');
  },

  // Renderizar tabla CRUD
  renderTable() {
    const tbody = document.getElementById('med-tbody');
    const count = document.getElementById('table-count');
    if (count) count.textContent = `${AppState.filteredMeds.length} registros`;

    const start = (AppState.currentPage - 1) * CONFIG.ITEMS_PER_PAGE;
    const page  = AppState.filteredMeds.slice(start, start + CONFIG.ITEMS_PER_PAGE);

    if (!page.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="empty-state"><i class="fas fa-inbox"></i><br/>Sin registros encontrados.</td></tr>`;
      return;
    }

    tbody.innerHTML = page.map(m => {
      const estado = getEstado(m);
      const isExpiring = isNearExpiry(m.vencimiento);
      return `
        <tr>
          <td><strong>#${m.id}</strong></td>
          <td>
            <div style="font-weight:600">${m.nombre}</div>
            <div style="font-size:0.73rem;color:var(--text-muted)">${m.codigo}</div>
          </td>
          <td><span style="background:var(--blue-50);color:var(--blue-700);padding:3px 10px;border-radius:99px;font-size:0.75rem;font-weight:600;">${capitalize(m.categoria)}</span></td>
          <td>
            <span style="font-weight:700;font-size:1rem;">${m.stock}</span>
            <span style="font-size:0.73rem;color:var(--text-muted)"> / min ${m.stockMin}</span>
          </td>
          <td>S/ ${Number(m.precio).toFixed(2)}</td>
          <td style="color:${isExpiring ? 'var(--red-500)' : 'inherit'}">${formatDate(m.vencimiento)} ${isExpiring ? '⚠️' : ''}</td>
          <td><span class="status-pill ${estado}">${capitalize(estado)}</span></td>
          <td>
            <div style="display:flex;gap:5px;">
              <button class="btn-icon view"   onclick="Inventario.viewMed(${m.id})"    title="Ver"><i class="fas fa-eye"></i></button>
              <button class="btn-icon edit"   onclick="Inventario.openEdit(${m.id})"   title="Editar"><i class="fas fa-pen"></i></button>
              <button class="btn-icon delete" onclick="Inventario.openDelete(${m.id})" title="Eliminar"><i class="fas fa-trash"></i></button>
            </div>
          </td>
        </tr>`;
    }).join('');
  },

  renderPagination() {
    AppState.totalPages = Math.max(1, Math.ceil(AppState.filteredMeds.length / CONFIG.ITEMS_PER_PAGE));
    const nums = document.getElementById('page-numbers');
    const prev = document.getElementById('prev-page');
    const next = document.getElementById('next-page');
    if (!nums) return;

    prev.disabled = AppState.currentPage === 1;
    next.disabled = AppState.currentPage === AppState.totalPages;

    nums.innerHTML = '';
    for (let i = 1; i <= AppState.totalPages; i++) {
      const btn = document.createElement('button');
      btn.className = `page-btn ${i === AppState.currentPage ? 'active' : ''}`;
      btn.textContent = i;
      btn.onclick = () => { AppState.currentPage = i; this.renderAll(); };
      nums.appendChild(btn);
    }
  },

  // Abrir modal de edición
  openEdit(id) {
    const med = AppState.medicamentos.find(m => m.id === id);
    if (!med) return;
    AppState.editingMedId = id;
    document.getElementById('modal-title').innerHTML = '<i class="fas fa-pen"></i> Editar Medicamento';
    document.getElementById('modal-save-text').textContent = 'Guardar Cambios';
    document.getElementById('med-id').value          = med.id;
    document.getElementById('med-nombre').value      = med.nombre;
    document.getElementById('med-codigo').value      = med.codigo;
    document.getElementById('med-categoria').value   = med.categoria;
    document.getElementById('med-stock').value       = med.stock;
    document.getElementById('med-stock-min').value   = med.stockMin;
    document.getElementById('med-precio').value      = med.precio;
    document.getElementById('med-vencimiento').value = med.vencimiento;
    document.getElementById('med-proveedor').value   = med.proveedor || '';
    document.getElementById('med-descripcion').value = med.descripcion || '';
    Modal.open('med-modal');
  },

  openCreate() {
    AppState.editingMedId = null;
    document.getElementById('modal-title').innerHTML = '<i class="fas fa-plus-circle"></i> Agregar Medicamento';
    document.getElementById('modal-save-text').textContent = 'Guardar Medicamento';
    document.getElementById('med-id').value = '';
    ['med-nombre','med-codigo','med-stock','med-stock-min','med-precio','med-vencimiento','med-proveedor','med-descripcion'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    Modal.open('med-modal');
  },

  openDelete(id) {
    const med = AppState.medicamentos.find(m => m.id === id);
    if (!med) return;
    AppState.deletingMedId = id;
    document.getElementById('delete-med-name').textContent = med.nombre;
    Modal.open('delete-modal');
  },

  viewMed(id) {
    const med = AppState.medicamentos.find(m => m.id === id);
    if (!med) return;
    showToast(`📋 ${med.nombre} — Stock: ${med.stock} uds. | Vence: ${formatDate(med.vencimiento)}`, 'info');
  },

  async saveMedicamento() {
    const btn = document.getElementById('modal-save');
    const nombre = document.getElementById('med-nombre').value.trim();
    const stock  = parseInt(document.getElementById('med-stock').value);

    if (!nombre) { showToast('El nombre es requerido.', 'warning'); return; }
    if (isNaN(stock) || stock < 0) { showToast('El stock debe ser un número válido.', 'warning'); return; }

    const data = {
      nombre,
      codigo:      document.getElementById('med-codigo').value.trim() || `MED-${Date.now()}`,
      categoria:   document.getElementById('med-categoria').value,
      stock,
      stockMin:    parseInt(document.getElementById('med-stock-min').value) || 10,
      precio:      parseFloat(document.getElementById('med-precio').value) || 0,
      vencimiento: document.getElementById('med-vencimiento').value || '',
      proveedor:   document.getElementById('med-proveedor').value.trim(),
      descripcion: document.getElementById('med-descripcion').value.trim(),
    };

    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';
    btn.disabled = true;

    try {
      if (AppState.editingMedId) {
        // TODO: PUT /api/medicamentos/:id — Aquí conectar API para actualizar en MySQL
        await API.updateMedicamento(AppState.editingMedId, data);
        showToast(`✅ ${data.nombre} actualizado correctamente.`, 'success');
      } else {
        // TODO: POST /api/medicamentos — Aquí conectar API para insertar en MySQL
        await API.createMedicamento(data);
        showToast(`✅ ${data.nombre} agregado al inventario.`, 'success');
      }
      Modal.close('med-modal');
      await this.loadMedicamentos();
      Alertas.render();
      updateBadges();
    } catch (err) {
      showToast(err.message || 'Error al guardar.', 'error');
    } finally {
      btn.innerHTML = '<i class="fas fa-floppy-disk"></i><span id="modal-save-text">Guardar</span>';
      btn.disabled = false;
    }
  },

  async confirmDelete() {
    if (!AppState.deletingMedId) return;
    try {
      // TODO: DELETE /api/medicamentos/:id — Aquí conectar API para eliminar en MySQL
      await API.deleteMedicamento(AppState.deletingMedId);
      showToast('Medicamento eliminado del inventario.', 'success');
      Modal.close('delete-modal');
      await this.loadMedicamentos();
      Alertas.render();
      updateBadges();
    } catch (err) {
      showToast(err.message || 'Error al eliminar.', 'error');
    }
  },

  // Buscador y filtros en tiempo real
  // TODO: Enviar parámetros al servidor: GET /api/medicamentos?q=&categoria=&estado=
  applyFilters() {
    const q     = (document.getElementById('med-search')?.value || '').toLowerCase();
    const cat   = document.getElementById('filter-categoria')?.value || '';
    const estado = document.getElementById('filter-estado')?.value || '';

    AppState.filteredMeds = AppState.medicamentos.filter(m => {
      const matchQ     = !q || m.nombre.toLowerCase().includes(q) || m.codigo.toLowerCase().includes(q) || m.categoria.toLowerCase().includes(q);
      const matchCat   = !cat || m.categoria === cat;
      const matchEst   = !estado || getEstado(m) === estado;
      return matchQ && matchCat && matchEst;
    });
    AppState.currentPage = 1;
    this.renderAll();
  },

  sort(field) {
    if (AppState.sortField === field) AppState.sortDir = AppState.sortDir === 'asc' ? 'desc' : 'asc';
    else { AppState.sortField = field; AppState.sortDir = 'asc'; }
    AppState.filteredMeds.sort((a, b) => {
      let va = a[field], vb = b[field];
      if (typeof va === 'string') va = va.toLowerCase();
      if (typeof vb === 'string') vb = vb.toLowerCase();
      return AppState.sortDir === 'asc' ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
    });
    this.renderAll();
  },

  exportCSV() {
    // TODO: Usar endpoint de exportación: GET /api/medicamentos/export?format=csv
    const headers = ['ID','Nombre','Categoría','Stock','Precio','Vencimiento','Estado'];
    const rows = AppState.medicamentos.map(m => [m.id, m.nombre, m.categoria, m.stock, m.precio, m.vencimiento, getEstado(m)]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'medicamentos.csv'; a.click();
    URL.revokeObjectURL(url);
    showToast('Archivo CSV exportado.', 'success');
  }
};


/* ══════════════════════════════════════════════════════════
   MÓDULO: DASHBOARD
══════════════════════════════════════════════════════════ */
const Dashboard = {
  render() {
    this.renderActivity();
    this.renderLowStockWidget();
    this.renderMainCharts();
  },

  renderActivity() {
    const container = document.getElementById('recent-activity');
    if (!container) return;
    // TODO: GET /api/atenciones/recientes?limit=5 — Aquí conectar API y MySQL
    const colorMap = { blue: 'rgba(30,107,255,0.1)', green: 'rgba(0,194,122,0.1)', red: 'rgba(239,68,68,0.1)', teal: 'rgba(20,184,166,0.1)' };
    const iconMap  = { atencion:'fa-stethoscope', stock:'fa-pills', alerta:'fa-bell', registro:'fa-user-plus' };
    container.innerHTML = SEED_ACTIVIDAD.map(a => `
      <div class="activity-item">
        <div class="activity-icon" style="background:${colorMap[a.color]};color:var(--${a.color === 'teal' ? 'teal' : a.color}-500)">
          <i class="fas ${iconMap[a.tipo] || 'fa-circle'}"></i>
        </div>
        <p class="activity-text">${a.texto}</p>
        <span class="activity-time">${a.tiempo}</span>
      </div>`).join('');
  },

  renderLowStockWidget() {
    const container = document.getElementById('low-stock-list');
    if (!container) return;
    const low = AppState.medicamentos.filter(m => m.stock <= CONFIG.STOCK_BAJO).sort((a,b) => a.stock - b.stock);
    if (!low.length) {
      container.innerHTML = '<div class="empty-state"><i class="fas fa-check-circle" style="color:var(--green-400)"></i><br/>¡Todo en orden! Sin alertas de stock.</div>';
      return;
    }
    container.innerHTML = low.slice(0,5).map(m => {
      const tipo = m.stock <= CONFIG.STOCK_CRITICO ? 'critical' : 'warning';
      return `
        <div class="low-stock-item ${tipo}">
          <div class="low-stock-info">
            <p class="low-stock-name">${m.nombre}</p>
            <p class="low-stock-meta">${m.codigo} · Mín: ${m.stockMin}</p>
          </div>
          <span class="stock-badge ${tipo}">${m.stock} uds</span>
        </div>`;
    }).join('');
  },

  renderMainCharts() {
    this.chartAtenciones();
    this.chartStock();
  },

  chartAtenciones() {
    const ctx = document.getElementById('chart-atenciones');
    if (!ctx) return;
    if (AppState.chartsInitialized['atenciones']) AppState.chartsInitialized['atenciones'].destroy();
    // TODO: GET /api/reportes/atenciones-semana → datos reales desde MySQL
    const labels = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
    const data   = [14, 22, 18, 27, 19, 8, 5];
    AppState.chartsInitialized['atenciones'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Atenciones',
          data,
          borderColor: '#1e6bff',
          backgroundColor: 'rgba(30,107,255,0.08)',
          borderWidth: 2.5,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#1e6bff',
          pointRadius: 4,
          pointHoverRadius: 7,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: true,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { color: '#94a3b8' } },
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
        }
      }
    });
  },

  chartStock() {
    const ctx = document.getElementById('chart-stock');
    if (!ctx) return;
    if (AppState.chartsInitialized['stock']) AppState.chartsInitialized['stock'].destroy();
    // TODO: GET /api/inventario/estadisticas-categoria → datos reales
    const cats = [...new Set(AppState.medicamentos.map(m => m.categoria))];
    const totals = cats.map(c => AppState.medicamentos.filter(m => m.categoria === c).reduce((sum,m) => sum + m.stock, 0));
    AppState.chartsInitialized['stock'] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: cats.map(capitalize),
        datasets: [{ data: totals, backgroundColor: ['#1e6bff','#00c27a','#f59e0b','#ef4444','#14b8a6','#8b5cf6'], borderWidth: 2, borderColor: '#fff' }]
      },
      options: {
        responsive: true, maintainAspectRatio: true,
        plugins: { legend: { position: 'bottom', labels: { color: '#64748b', font: { size: 11 } } } },
        cutout: '65%',
      }
    });
  }
};


/* ══════════════════════════════════════════════════════════
   MÓDULO: REPORTES
   TODO: GET /api/reportes → datos estadísticos desde MySQL
   SQL: SELECT causa, COUNT(*) as total FROM Atenciones GROUP BY causa
══════════════════════════════════════════════════════════ */
const Reportes = {
  renderCharts() {
    this.chartEnfermedades();
    this.chartMensual();
    this.chartEdad();
    this.renderDiagnosticosTable();
  },

  chartEnfermedades() {
    const ctx = document.getElementById('chart-enfermedades');
    if (!ctx || AppState.chartsInitialized['enfermedades']) return;
    // TODO: SELECT causa, COUNT(*) FROM Atenciones GROUP BY causa ORDER BY total DESC LIMIT 6
    AppState.chartsInitialized['enfermedades'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: SEED_DIAGNOSTICOS.map(d => d.causa.split(' ')[0]),
        datasets: [{ label: 'Casos', data: SEED_DIAGNOSTICOS.map(d => d.total), backgroundColor: ['#1e6bff','#00c27a','#f59e0b','#ef4444','#14b8a6','#8b5cf6'], borderRadius: 8 }]
      },
      options: {
        responsive: true, maintainAspectRatio: true,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { color: '#94a3b8' } },
          x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 10 } } }
        }
      }
    });
  },

  chartMensual() {
    const ctx = document.getElementById('chart-mensual');
    if (!ctx || AppState.chartsInitialized['mensual']) return;
    // TODO: SELECT MONTH(fecha), COUNT(*) FROM Atenciones GROUP BY MONTH(fecha) ORDER BY MONTH(fecha)
    AppState.chartsInitialized['mensual'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'],
        datasets: [{
          label: 'Atenciones',
          data: [42, 38, 55, 61, 48, 70, 65, 80, 73, 58, 46, 52],
          borderColor: '#00c27a', backgroundColor: 'rgba(0,194,122,0.08)',
          borderWidth: 2.5, fill: true, tension: 0.4,
          pointBackgroundColor: '#00c27a', pointRadius: 3,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { color: '#94a3b8' }, grid: { color: 'rgba(0,0,0,0.04)' } }, x: { ticks: { color: '#94a3b8' }, grid: { display: false } } }
      }
    });
  },

  chartEdad() {
    const ctx = document.getElementById('chart-edad');
    if (!ctx || AppState.chartsInitialized['edad']) return;
    // TODO: SELECT CASE WHEN edad BETWEEN 14 AND 16 THEN '14-16' ... FROM Pacientes
    AppState.chartsInitialized['edad'] = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['14-16 años','17-18 años','19-20 años','21+ años'],
        datasets: [{ data: [35, 45, 15, 5], backgroundColor: ['#1e6bff','#00c27a','#f59e0b','#8b5cf6'], borderWidth: 2, borderColor: '#fff' }]
      },
      options: {
        responsive: true, maintainAspectRatio: true,
        plugins: { legend: { position: 'bottom', labels: { color: '#64748b', font: { size: 11 } } } }
      }
    });
  },

  renderDiagnosticosTable() {
    const tbody = document.getElementById('enfermedades-tbody');
    if (!tbody) return;
    const total = SEED_DIAGNOSTICOS.reduce((s, d) => s + d.total, 0);
    tbody.innerHTML = SEED_DIAGNOSTICOS.map((d, i) => {
      const pct = ((d.total / total) * 100).toFixed(1);
      const trend = i < 2 ? '↑ Alta' : i < 4 ? '→ Estable' : '↓ Baja';
      const tColor = i < 2 ? 'var(--red-500)' : i < 4 ? 'var(--amber-500)' : 'var(--green-500)';
      return `
        <tr>
          <td><strong>#${i + 1}</strong></td>
          <td>${d.causa}</td>
          <td><strong>${d.total}</strong></td>
          <td>
            <div style="display:flex;align-items:center;gap:8px;">
              <div style="flex:1;height:6px;background:var(--gray-100);border-radius:99px;overflow:hidden">
                <div style="width:${pct}%;height:100%;background:var(--primary);border-radius:99px;"></div>
              </div>
              ${pct}%
            </div>
          </td>
          <td style="color:${tColor};font-weight:700;font-size:0.82rem">${trend}</td>
        </tr>`;
    }).join('');
  }
};


/* ══════════════════════════════════════════════════════════
   MÓDULO: ALERTAS
   TODO: GET /api/inventario/alertas → medicamentos bajo umbral
   SQL: SELECT * FROM Medicamentos WHERE stock <= stock_minimo ORDER BY stock ASC
══════════════════════════════════════════════════════════ */
const Alertas = {
  render() {
    const container = document.getElementById('alerts-container');
    if (!container) return;

    const low = AppState.medicamentos.filter(m => m.stock <= CONFIG.STOCK_BAJO).sort((a,b) => a.stock - b.stock);

    if (!low.length) {
      container.innerHTML = `
        <div class="coming-soon-placeholder" style="padding:60px">
          <i class="fas fa-check-circle" style="color:var(--green-400)"></i>
          <h3>¡Sin alertas activas!</h3>
          <p>Todos los medicamentos tienen stock suficiente.</p>
        </div>`;
      return;
    }

    container.innerHTML = low.map(m => {
      const tipo = m.stock <= CONFIG.STOCK_CRITICO ? 'critical' : 'warning';
      const icono = tipo === 'critical' ? 'fa-triangle-exclamation' : 'fa-exclamation-circle';
      return `
        <div class="alert-item ${tipo}">
          <div class="alert-icon"><i class="fas ${icono}"></i></div>
          <div class="alert-body">
            <p class="alert-title">${m.nombre} <span style="font-weight:400;font-size:0.82rem">(${m.codigo})</span></p>
            <p class="alert-desc">Stock actual: <strong>${m.stock} uds</strong> · Mínimo requerido: <strong>${m.stockMin} uds</strong> · Proveedor: ${m.proveedor || 'No especificado'}</p>
          </div>
          <div class="alert-actions">
            <button class="btn-secondary" style="font-size:0.8rem;padding:7px 14px" onclick="Inventario.openEdit(${m.id})">
              <i class="fas fa-pen"></i> Actualizar
            </button>
            <button class="btn-ghost" style="font-size:0.8rem" onclick="this.closest('.alert-item').remove()">
              <i class="fas fa-eye-slash"></i>
            </button>
          </div>
        </div>`;
    }).join('');
  }
};


/* ══════════════════════════════════════════════════════════
   MÓDULO: MODAL
══════════════════════════════════════════════════════════ */
const Modal = {
  open(id) {
    const el = document.getElementById(id);
    if (el) { el.classList.remove('hidden'); }
  },
  close(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  }
};


/* ══════════════════════════════════════════════════════════
   MÓDULO: NAVEGACIÓN
══════════════════════════════════════════════════════════ */
function navigateTo(section) {
  // Ocultar sección activa
  document.querySelectorAll('.section').forEach(s => { s.classList.add('hidden'); s.classList.remove('active'); });
  // Mostrar sección destino
  const target = document.getElementById(`section-${section}`);
  if (target) { target.classList.remove('hidden'); target.classList.add('active'); }

  // Actualizar nav items
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navItem = document.querySelector(`.nav-item[data-section="${section}"]`);
  if (navItem) navItem.classList.add('active');

  // Breadcrumb
  const labels = { dashboard:'Dashboard', inventario:'Inventario', pacientes:'Pacientes', atenciones:'Atenciones', reportes:'Reportes', alertas:'Alertas', configuracion:'Configuración' };
  const bc = document.getElementById('breadcrumb-text');
  if (bc) bc.textContent = labels[section] || section;

  AppState.currentSection = section;

  // Re-renderizar gráficas de reportes si es necesario
  if (section === 'reportes') Reportes.renderCharts();

  // Cerrar sidebar en mobile
  const sidebar = document.getElementById('sidebar');
  if (window.innerWidth < 768) {
    sidebar.classList.remove('mobile-open');
    document.getElementById('sidebar-overlay')?.classList.remove('visible');
  }
}


/* ══════════════════════════════════════════════════════════
   FUNCIONES UTILITARIAS
══════════════════════════════════════════════════════════ */
function getEstado(m) {
  if (m.stock <= CONFIG.STOCK_CRITICO) return 'critico';
  if (m.stock <= CONFIG.STOCK_BAJO)    return 'bajo';
  return 'normal';
}

function capitalize(s) {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
}

function isNearExpiry(dateStr) {
  if (!dateStr) return false;
  const diff = new Date(dateStr) - new Date();
  return diff < 60 * 24 * 60 * 60 * 1000; // 60 días
}

function updateKPIs() {
  const meds      = AppState.medicamentos;
  const total     = meds.length;
  const alertas   = meds.filter(m => m.stock <= CONFIG.STOCK_BAJO).length;

  const kpiMeds   = document.getElementById('kpi-medicamentos');
  const kpiAlerts = document.getElementById('kpi-alertas');
  if (kpiMeds)   kpiMeds.textContent   = total;
  if (kpiAlerts) kpiAlerts.textContent = alertas;
}

function updateBadges() {
  const meds    = AppState.medicamentos;
  const alertas = meds.filter(m => m.stock <= CONFIG.STOCK_BAJO).length;

  const lowBadge   = document.getElementById('low-stock-badge');
  const alertBadge = document.getElementById('alerts-badge');
  const notifCount = document.getElementById('notif-count');

  if (lowBadge)   lowBadge.textContent   = alertas > 0 ? alertas : '';
  if (alertBadge) alertBadge.textContent = alertas > 0 ? alertas : '';
  if (notifCount) notifCount.textContent  = alertas > 0 ? alertas : '';
}

function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const iconMap = { success:'fa-check-circle', error:'fa-circle-xmark', warning:'fa-triangle-exclamation', info:'fa-circle-info' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fas ${iconMap[type] || 'fa-circle-info'}"></i><span>${msg}</span>`;
  container.prepend(toast);
  setTimeout(() => {
    toast.classList.add('toast-fade-out');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// Buscador global de la topbar
// TODO: GET /api/search?q={query} → buscar en múltiples tablas del backend
function handleGlobalSearch(q) {
  const dropdown = document.getElementById('search-results');
  if (!q.trim()) { dropdown.classList.add('hidden'); return; }

  const results = AppState.medicamentos.filter(m =>
    m.nombre.toLowerCase().includes(q.toLowerCase()) || m.codigo.toLowerCase().includes(q.toLowerCase())
  ).slice(0, 6);

  if (!results.length) { dropdown.classList.add('hidden'); return; }
  dropdown.classList.remove('hidden');
  dropdown.innerHTML = results.map(m => `
    <div class="search-result-item" onclick="navigateTo('inventario');dropdown.classList.add('hidden')">
      <i class="fas fa-pills"></i>
      <div>
        <div style="font-weight:600;font-size:0.84rem">${m.nombre}</div>
        <div style="font-size:0.73rem;color:var(--text-muted)">${m.codigo} · Stock: ${m.stock}</div>
      </div>
    </div>`).join('');
}


/* ══════════════════════════════════════════════════════════
   INICIALIZACIÓN DE EVENT LISTENERS
   Todos los listeners de la UI se configuran aquí
══════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', async () => {

  // ── LOADER ──────────────────────────────────────────────
  setTimeout(() => {
    document.getElementById('loader')?.classList.add('fade-out');
  }, 1800);

  // ── AUTH ─────────────────────────────────────────────────
  await Auth.init();

  document.getElementById('btn-login')?.addEventListener('click', () => Auth.handleLogin());
  document.getElementById('login-password')?.addEventListener('keydown', e => { if (e.key === 'Enter') Auth.handleLogin(); });
  document.getElementById('btn-register')?.addEventListener('click', () => Auth.handleRegister());
  document.getElementById('btn-logout')?.addEventListener('click', () => Auth.logout());

  // Auth tabs
  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`tab-${tab.dataset.tab}`)?.classList.add('active');
    });
  });

  // ── SIDEBAR TOGGLE ───────────────────────────────────────
  const sidebar = document.getElementById('sidebar');
  document.getElementById('sidebar-toggle')?.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
  });

  // Mobile overlay
  const overlay = document.createElement('div');
  overlay.id = 'sidebar-overlay'; overlay.className = 'sidebar-overlay';
  document.body.appendChild(overlay);

  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    sidebar.classList.toggle('mobile-open');
    overlay.classList.toggle('visible');
  });
  overlay.addEventListener('click', () => {
    sidebar.classList.remove('mobile-open');
    overlay.classList.remove('visible');
  });

  // ── NAVEGACIÓN SIDEBAR ───────────────────────────────────
  document.querySelectorAll('.nav-item[data-section]').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      navigateTo(item.dataset.section);
    });
  });

  // ── INVENTARIO ───────────────────────────────────────────
  document.getElementById('btn-add-med')?.addEventListener('click', () => Inventario.openCreate());
  document.getElementById('btn-export')?.addEventListener('click', () => Inventario.exportCSV());

  // Buscador en tiempo real (inventario)
  // TODO: Zona preparada para fetch al backend con debounce
  let searchTimeout;
  document.getElementById('med-search')?.addEventListener('input', e => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => Inventario.applyFilters(), 250);
  });
  document.getElementById('filter-categoria')?.addEventListener('change', () => Inventario.applyFilters());
  document.getElementById('filter-estado')?.addEventListener('change', () => Inventario.applyFilters());
  document.getElementById('btn-reset-filters')?.addEventListener('click', () => {
    document.getElementById('med-search').value = '';
    document.getElementById('filter-categoria').value = '';
    document.getElementById('filter-estado').value = '';
    AppState.filteredMeds = [...AppState.medicamentos];
    AppState.currentPage = 1;
    Inventario.renderAll();
  });

  // Ordenar tabla por columna
  document.querySelectorAll('.data-table th[data-sort]').forEach(th => {
    th.addEventListener('click', () => Inventario.sort(th.dataset.sort));
  });

  // Paginación
  document.getElementById('prev-page')?.addEventListener('click', () => {
    if (AppState.currentPage > 1) { AppState.currentPage--; Inventario.renderAll(); }
  });
  document.getElementById('next-page')?.addEventListener('click', () => {
    if (AppState.currentPage < AppState.totalPages) { AppState.currentPage++; Inventario.renderAll(); }
  });

  // Vista cards / tabla
  document.getElementById('view-cards')?.addEventListener('click', function() {
    document.getElementById('med-cards-grid').style.display = 'grid';
    document.querySelector('.table-container').style.display = 'none';
    this.classList.add('active'); document.getElementById('view-table').classList.remove('active');
  });
  document.getElementById('view-table')?.addEventListener('click', function() {
    document.getElementById('med-cards-grid').style.display = 'none';
    document.querySelector('.table-container').style.display = 'block';
    this.classList.add('active'); document.getElementById('view-cards').classList.remove('active');
  });

  // ── MODAL MEDICAMENTO ────────────────────────────────────
  document.getElementById('modal-save')?.addEventListener('click', () => Inventario.saveMedicamento());
  document.getElementById('modal-close')?.addEventListener('click', () => Modal.close('med-modal'));
  document.getElementById('modal-cancel')?.addEventListener('click', () => Modal.close('med-modal'));
  document.getElementById('med-modal')?.addEventListener('click', e => { if (e.target.id === 'med-modal') Modal.close('med-modal'); });

  // ── MODAL ELIMINAR ───────────────────────────────────────
  document.getElementById('delete-confirm')?.addEventListener('click', () => Inventario.confirmDelete());
  document.getElementById('delete-cancel')?.addEventListener('click', () => Modal.close('delete-modal'));
  document.getElementById('delete-modal-close')?.addEventListener('click', () => Modal.close('delete-modal'));

  // ── ALERTAS ──────────────────────────────────────────────
  document.getElementById('btn-resolve-all')?.addEventListener('click', () => {
    document.querySelectorAll('.alert-item').forEach(a => a.remove());
    showToast('Todas las alertas marcadas como resueltas.', 'success');
  });

  // ── CONFIGURACIÓN ────────────────────────────────────────
  document.getElementById('btn-save-config')?.addEventListener('click', () => {
    const critico = parseInt(document.getElementById('config-stock-critico')?.value);
    const bajo    = parseInt(document.getElementById('config-stock-bajo')?.value);
    if (critico > 0) { CONFIG.STOCK_CRITICO = critico; localStorage.setItem('cfg_stock_critico', critico); }
    if (bajo > 0)    { CONFIG.STOCK_BAJO = bajo;       localStorage.setItem('cfg_stock_bajo', bajo); }
    showToast('Configuración guardada correctamente.', 'success');
    updateBadges(); Alertas.render(); Dashboard.renderLowStockWidget();
  });

  document.getElementById('btn-clear-data')?.addEventListener('click', () => {
    if (confirm('¿Eliminar todos los datos de demo y restaurar datos iniciales?')) {
      localStorage.removeItem(CONFIG.LS_KEY_MEDS);
      Inventario.loadMedicamentos().then(() => { Dashboard.renderLowStockWidget(); Alertas.render(); updateBadges(); });
      showToast('Datos restaurados al estado inicial.', 'info');
    }
  });

  // ── BUSCADOR GLOBAL ──────────────────────────────────────
  // TODO: Conectar con GET /api/search?q= para buscar en múltiples tablas
  let globalSearchTimeout;
  document.getElementById('global-search')?.addEventListener('input', e => {
    clearTimeout(globalSearchTimeout);
    globalSearchTimeout = setTimeout(() => handleGlobalSearch(e.target.value), 300);
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.topbar-search')) {
      document.getElementById('search-results')?.classList.add('hidden');
    }
  });

  // ── CHART CONTROLS ───────────────────────────────────────
  document.querySelectorAll('.chart-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      this.closest('.chart-controls')?.querySelectorAll('.chart-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      // TODO: Refetch data según período: GET /api/reportes/atenciones?periodo={period}
      const periods = { semana:[14,22,18,27,19,8,5], mes:[42,38,55,61,48,70,65,80,73,58,46,52].slice(0,7), año:[42,38,55,61,48,70,65,80,73,58,46,52] };
      const chart = AppState.chartsInitialized['atenciones'];
      if (chart) {
        chart.data.datasets[0].data = periods[this.dataset.period] || periods.semana;
        chart.update('active');
      }
    });
  });

  // ── BOTÓN NUEVA ATENCIÓN (hero) ───────────────────────────
  document.getElementById('btn-add-patient')?.addEventListener('click', () => {
    showToast('Módulo de pacientes — Conecta tu API REST para habilitarlo.', 'info');
  });

  // ── REPORTES ──────────────────────────────────────────────
  document.getElementById('btn-apply-report')?.addEventListener('click', () => {
    const from = document.getElementById('report-from')?.value;
    const to   = document.getElementById('report-to')?.value;
    // TODO: GET /api/reportes?fechaDesde=${from}&fechaHasta=${to} → filtrar por fecha en MySQL
    if (from && to) showToast(`Filtrando datos del ${from} al ${to} (conecta la API para datos reales).`, 'info');
    else showToast('Selecciona un rango de fechas.', 'warning');
  });

  // Exportar a PDF
  document.querySelectorAll('[class*="btn-secondary"]').forEach(btn => {
    if (btn.textContent.includes('PDF')) {
      btn.addEventListener('click', () => { showToast('Exportación a PDF — Integra una librería como jsPDF.', 'info'); });
    }
    if (btn.textContent.includes('Excel')) {
      btn.addEventListener('click', () => { showToast('Exportación a Excel — Integra SheetJS para datos reales.', 'info'); });
    }
  });

  // Notificaciones
  document.getElementById('notif-btn')?.addEventListener('click', () => {
    const count = AppState.medicamentos.filter(m => m.stock <= CONFIG.STOCK_BAJO).length;
    if (count > 0) { navigateTo('alertas'); }
    else showToast('No tienes notificaciones pendientes.', 'info');
  });

  console.log('%c 🏥 MediTrack Pro v2.0 — Sistema de Gestión de Salud', 'color:#00c27a;font-size:14px;font-weight:bold');
  console.log('%c Conecta tu backend en CONFIG.API_BASE_URL', 'color:#94a3b8;font-size:11px');
});