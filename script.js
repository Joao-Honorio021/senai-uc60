/**
 * HelpDesk Pro — script.js
 * SPA Vanilla JS — Gestão de Chamados
 */

// =============================================================
// 1. BANCO DE DADOS (arrays / localStorage)
// =============================================================

const LS = {
    get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  };
  
  // Dados iniciais (seed) — carregados uma única vez
  function seedData() {
    if (LS.get('hd_seeded')) return;
  
    LS.set('hd_clientes', [
      { id: 1, razaoSocial: 'Tech Solutions Ltda', cnpj: '12.345.678/0001-90', status: 'Ativo' },
      { id: 2, razaoSocial: 'Mega Corp S.A.',       cnpj: '98.765.432/0001-11', status: 'Ativo' },
      { id: 3, razaoSocial: 'StartUp Nova',          cnpj: '11.222.333/0001-44', status: 'Inativo' },
    ]);
    LS.set('hd_usuarios', [
      { id: 1, nome: 'Admin Sistema', email: 'admin@demo.com',   perfil: 'ADMIN',    clienteId: null },
      { id: 2, nome: 'Carlos Suporte', email: 'carlos@demo.com', perfil: 'SUPORTE',  clienteId: null },
      { id: 3, nome: 'Ana Cliente',    email: 'ana@demo.com',    perfil: 'CLIENTE',  clienteId: 1 },
      { id: 4, nome: 'Bruno Cliente',  email: 'bruno@demo.com',  perfil: 'CLIENTE',  clienteId: 2 },
    ]);
    LS.set('hd_sistemas', [
      { id: 1, nome: 'ERP Core',      clienteId: 1 },
      { id: 2, nome: 'Portal Web',    clienteId: 1 },
      { id: 3, nome: 'App Mobile',    clienteId: 2 },
    ]);
    LS.set('hd_modulos', [
      { id: 1, nome: 'Financeiro',   sistemaId: 1 },
      { id: 2, nome: 'Estoque',      sistemaId: 1 },
      { id: 3, nome: 'Dashboard',    sistemaId: 2 },
      { id: 4, nome: 'Relatórios',   sistemaId: 2 },
      { id: 5, nome: 'Notificações', sistemaId: 3 },
    ]);
    LS.set('hd_tipos', [
      { id: 1, categoria: 'Corretiva',  descricao: 'Correção de erros e falhas.' },
      { id: 2, categoria: 'Evolutiva',  descricao: 'Melhorias e novas funcionalidades.' },
      { id: 3, categoria: 'Preventiva', descricao: 'Manutenção proativa.' },
      { id: 4, categoria: 'Consultoria',descricao: 'Dúvidas e orientações.' },
    ]);
    LS.set('hd_chamados', [
      { id: 1001, titulo: 'Erro ao gerar boleto',      status: 'ABERTO',       sistemaId: 1, moduloId: 1, responsavelId: 2, tipoId: 1, clienteId: 1, data: '2025-06-01', descricao: 'Ao tentar gerar boleto, o sistema retorna erro 500.' },
      { id: 1002, titulo: 'Lentidão no módulo de estoque', status: 'EM_ANDAMENTO', sistemaId: 1, moduloId: 2, responsavelId: 2, tipoId: 3, clienteId: 1, data: '2025-06-03', descricao: 'O módulo de estoque está lento ao carregar listas.' },
      { id: 1003, titulo: 'Solicitação de novo relatório', status: 'AGUARDANDO',   sistemaId: 2, moduloId: 4, responsavelId: 2, tipoId: 2, clienteId: 1, data: '2025-06-04', descricao: 'Solicito relatório de vendas por período.' },
      { id: 1004, titulo: 'App não abre em Android 14',   status: 'ABERTO',       sistemaId: 3, moduloId: 5, responsavelId: 2, tipoId: 1, clienteId: 2, data: '2025-06-05', descricao: 'Após atualização do Android, o app não abre.' },
      { id: 1005, titulo: 'Integração com Totvs',         status: 'FECHADO',      sistemaId: 1, moduloId: 1, responsavelId: 2, tipoId: 2, clienteId: 1, data: '2025-05-20', descricao: 'Integração concluída com sucesso.' },
    ]);
    LS.set('hd_mensagens', {
      1001: [
        { id: 1, usuarioId: 3, texto: 'Bom dia, ao tentar gerar o boleto aparece erro 500.', data: '2025-06-01 09:00', tipo: 'cliente' },
        { id: 2, usuarioId: 2, texto: 'Entendido. Já estou verificando o problema.', data: '2025-06-01 09:15', tipo: 'suporte' },
      ],
      1002: [
        { id: 1, usuarioId: 4, texto: 'O sistema está muito lento ao abrir a lista de produtos.', data: '2025-06-03 14:00', tipo: 'cliente' },
      ],
      1003: [], 1004: [], 1005: [
        { id: 1, usuarioId: 2, texto: 'Integração configurada e testada com sucesso!', data: '2025-05-20 16:30', tipo: 'suporte' },
        { id: 2, usuarioId: 3, texto: 'Perfeito, obrigado!', data: '2025-05-20 17:00', tipo: 'cliente' },
      ],
    });
  
    LS.set('hd_seeded', true);
  }
  
  // Helpers de acesso ao "banco"
  const DB = {
    clientes:  () => LS.get('hd_clientes')  || [],
    usuarios:  () => LS.get('hd_usuarios')  || [],
    sistemas:  () => LS.get('hd_sistemas')  || [],
    modulos:   () => LS.get('hd_modulos')   || [],
    tipos:     () => LS.get('hd_tipos')     || [],
    chamados:  () => LS.get('hd_chamados')  || [],
    mensagens: () => LS.get('hd_mensagens') || {},
    save: (k, v) => LS.set('hd_' + k, v),
  };
  
  // Gerar próximo ID
  function nextId(arr) { return arr.length ? Math.max(...arr.map(i => i.id)) + 1 : 1; }
  
  // =============================================================
  // 2. AUTH
  // =============================================================
  
  const FIXED_USER = { email: 'admin@demo.com', senha: '123456', nome: 'Admin Sistema', perfil: 'ADMIN' };
  let currentUser = null;
  
  function doLogin(email, senha) {
    if (email === FIXED_USER.email && senha === FIXED_USER.senha) {
      currentUser = { nome: FIXED_USER.nome, email: FIXED_USER.email, perfil: FIXED_USER.perfil };
      LS.set('hd_session', currentUser);
      return true;
    }
    return false;
  }
  
  function doLogout() {
    currentUser = null;
    localStorage.removeItem('hd_session');
    showLogin();
  }
  
  function restoreSession() {
    const s = LS.get('hd_session');
    if (s) { currentUser = s; return true; }
    return false;
  }
  
  // =============================================================
  // 3. ROUTER / SPA
  // =============================================================
  
  let activePage = 'dashboard';
  
  function navigate(page, params = {}) {
    activePage = page;
    // Update sidebar
    document.querySelectorAll('.nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.page === page);
    });
    // Update header title
    const titles = {
      dashboard: 'Dashboard', clientes: 'Clientes', usuarios: 'Usuários',
      sistemas: 'Sistemas', modulos: 'Módulos', tipos: 'Tipos de Manutenção',
      chamados: 'Chamados', chamado_detail: 'Detalhe do Chamado',
    };
    document.getElementById('header-page-title').textContent = titles[page] || page;
    // Render page
    const content = document.getElementById('page-content');
    content.innerHTML = '';
    const renders = {
      dashboard:       renderDashboard,
      clientes:        renderClientes,
      usuarios:        renderUsuarios,
      sistemas:        renderSistemas,
      modulos:         renderModulos,
      tipos:           renderTipos,
      chamados:        renderChamados,
      chamado_detail:  () => renderChamadoDetail(params.id),
    };
    if (renders[page]) renders[page]();
    // Update badge
    updateBadge();
    // Close sidebar on mobile
    closeSidebarMobile();
  }
  
  function updateBadge() {
    const abertos = DB.chamados().filter(c => c.status === 'ABERTO').length;
    document.getElementById('badge-abertos').textContent = abertos;
  }
  
  // =============================================================
  // 4. UI HELPERS
  // =============================================================
  
  function showLogin() {
    document.getElementById('login-screen').classList.remove('hidden');
    document.getElementById('app').classList.add('hidden');
  }
  function showApp() {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    document.getElementById('header-user-name').textContent = currentUser.nome;
    document.getElementById('header-user-role').textContent = currentUser.perfil;
    document.getElementById('header-avatar').textContent = currentUser.nome.charAt(0).toUpperCase();
    document.getElementById('sidebar-user-name').textContent = currentUser.email;
    navigate('dashboard');
  }
  
  function showToast(msg, type = 'success') {
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  }
  
  function openModal(title, bodyHTML, onConfirm = null) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHTML;
    document.getElementById('modal-overlay').classList.remove('hidden');
  }
  function closeModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
  }
  
  function closeSidebarMobile() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.remove('active');
  }
  
  // Status helpers
  function statusBadge(status) {
    const map = {
      ABERTO:       ['badge-blue',   'Aberto'],
      EM_ANDAMENTO: ['badge-orange', 'Em Andamento'],
      AGUARDANDO:   ['badge-purple', 'Aguardando'],
      FECHADO:      ['badge-green',  'Fechado'],
    };
    const [cls, label] = map[status] || ['badge-gray', status];
    return `<span class="badge ${cls}">${label}</span>`;
  }
  
  function perfilBadge(perfil) {
    const map = { ADMIN: 'badge-blue', SUPORTE: 'badge-orange', CLIENTE: 'badge-green' };
    return `<span class="badge ${map[perfil] || 'badge-gray'}">${perfil}</span>`;
  }
  
  function formatDate(d) {
    if (!d) return '—';
    const [y, m, day] = d.split('-');
    return `${day}/${m}/${y}`;
  }
  
  function getClienteNome(id) {
    const c = DB.clientes().find(x => x.id === id);
    return c ? c.razaoSocial : '—';
  }
  function getSistemaNome(id) {
    const s = DB.sistemas().find(x => x.id === id);
    return s ? s.nome : '—';
  }
  function getModuloNome(id) {
    const m = DB.modulos().find(x => x.id === id);
    return m ? m.nome : '—';
  }
  function getUsuarioNome(id) {
    const u = DB.usuarios().find(x => x.id === id);
    return u ? u.nome : '—';
  }
  
  // Select options helpers
  function clienteOptions(selected = '') {
    return DB.clientes().map(c =>
      `<option value="${c.id}" ${c.id == selected ? 'selected' : ''}>${c.razaoSocial}</option>`
    ).join('');
  }
  function sistemaOptions(selected = '') {
    return DB.sistemas().map(s =>
      `<option value="${s.id}" ${s.id == selected ? 'selected' : ''}>${s.nome} (${getClienteNome(s.clienteId)})</option>`
    ).join('');
  }
  function moduloOptions(selected = '') {
    return DB.modulos().map(m =>
      `<option value="${m.id}" ${m.id == selected ? 'selected' : ''}>${m.nome} — ${getSistemaNome(m.sistemaId)}</option>`
    ).join('');
  }
  function usuarioOptions(selected = '') {
    return DB.usuarios().map(u =>
      `<option value="${u.id}" ${u.id == selected ? 'selected' : ''}>${u.nome}</option>`
    ).join('');
  }
  function tipoOptions(selected = '') {
    return DB.tipos().map(t =>
      `<option value="${t.id}" ${t.id == selected ? 'selected' : ''}>${t.categoria}</option>`
    ).join('');
  }
  
  // =============================================================
  // 5. PÁGINAS
  // =============================================================
  
  // ---- 5.1 DASHBOARD ----
  function renderDashboard() {
    const chamados = DB.chamados();
    const counts = {
      ABERTO:       chamados.filter(c => c.status === 'ABERTO').length,
      EM_ANDAMENTO: chamados.filter(c => c.status === 'EM_ANDAMENTO').length,
      AGUARDANDO:   chamados.filter(c => c.status === 'AGUARDANDO').length,
      FECHADO:      chamados.filter(c => c.status === 'FECHADO').length,
    };
    const ultimos = [...chamados].reverse().slice(0, 6);
  
    document.getElementById('page-content').innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-title">Olá, ${currentUser.nome.split(' ')[0]}! 👋</div>
          <div class="page-subtitle">Bem-vindo ao painel de controle do HelpDesk Pro.</div>
        </div>
      </div>
  
      <div class="stat-grid">
        <div class="stat-card blue">
          <div class="stat-label">Abertos</div>
          <div class="stat-value">${counts.ABERTO}</div>
          <div class="stat-icon">📂</div>
        </div>
        <div class="stat-card orange">
          <div class="stat-label">Em Andamento</div>
          <div class="stat-value">${counts.EM_ANDAMENTO}</div>
          <div class="stat-icon">⚙️</div>
        </div>
        <div class="stat-card purple">
          <div class="stat-label">Aguardando</div>
          <div class="stat-value">${counts.AGUARDANDO}</div>
          <div class="stat-icon">⏳</div>
        </div>
        <div class="stat-card green">
          <div class="stat-label">Fechados</div>
          <div class="stat-value">${counts.FECHADO}</div>
          <div class="stat-icon">✅</div>
        </div>
      </div>
  
      <div class="card">
        <div class="card-header">
          <span class="card-title">Últimos Chamados</span>
          <button class="btn-primary" onclick="navigate('chamados')">Ver todos →</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Título</th>
                <th>Status</th>
                <th>Sistema</th>
                <th>Responsável</th>
                <th>Data</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              ${ultimos.length ? ultimos.map(c => `
                <tr>
                  <td><strong>#${c.id}</strong></td>
                  <td>${c.titulo}</td>
                  <td>${statusBadge(c.status)}</td>
                  <td>${getSistemaNome(c.sistemaId)}</td>
                  <td>${getUsuarioNome(c.responsavelId)}</td>
                  <td>${formatDate(c.data)}</td>
                  <td><button class="btn-view" onclick="navigate('chamado_detail',{id:${c.id}})">Ver</button></td>
                </tr>
              `).join('') : '<tr class="empty-row"><td colspan="7">Nenhum chamado encontrado.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }
  
  // ---- 5.2 CLIENTES ----
  function renderClientes() {
    const clientes = DB.clientes();
    document.getElementById('page-content').innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-title">Clientes</div>
          <div class="page-subtitle">${clientes.length} cliente(s) cadastrado(s)</div>
        </div>
        <button class="btn-primary" id="btn-novo-cliente">+ Novo Cliente</button>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Razão Social</th><th>CNPJ</th><th>Status</th><th>Ações</th></tr>
            </thead>
            <tbody id="tb-clientes">
              ${renderClientesRows()}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById('btn-novo-cliente').addEventListener('click', () => openModalCliente());
  }
  
  function renderClientesRows() {
    const clientes = DB.clientes();
    if (!clientes.length) return '<tr class="empty-row"><td colspan="4">Nenhum cliente.</td></tr>';
    return clientes.map(c => `
      <tr>
        <td><strong>${c.razaoSocial}</strong></td>
        <td>${c.cnpj}</td>
        <td><span class="badge ${c.status === 'Ativo' ? 'badge-green' : 'badge-red'}">${c.status}</span></td>
        <td class="td-actions">
          <button class="btn-edit" onclick="openModalCliente(${c.id})">Editar</button>
          <button class="btn-danger" onclick="deleteCliente(${c.id})">Excluir</button>
        </td>
      </tr>
    `).join('');
  }
  
  function openModalCliente(id = null) {
    const c = id ? DB.clientes().find(x => x.id === id) : null;
    openModal(c ? 'Editar Cliente' : 'Novo Cliente', `
      <form id="form-cliente" class="form-grid">
        <div class="form-group">
          <label>Razão Social *</label>
          <input type="text" name="razaoSocial" value="${c?.razaoSocial || ''}" required placeholder="Nome da empresa" />
        </div>
        <div class="form-group">
          <label>CNPJ *</label>
          <input type="text" name="cnpj" value="${c?.cnpj || ''}" required placeholder="00.000.000/0000-00" />
        </div>
        <div class="form-group">
          <label>Status</label>
          <select name="status">
            <option value="Ativo" ${c?.status === 'Ativo' ? 'selected' : ''}>Ativo</option>
            <option value="Inativo" ${c?.status === 'Inativo' ? 'selected' : ''}>Inativo</option>
          </select>
        </div>
        <div class="form-actions full">
          <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
          <button type="submit" class="btn-primary">💾 Salvar</button>
        </div>
      </form>
    `);
    document.getElementById('form-cliente').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = Object.fromEntries(fd.entries());
      const clientes = DB.clientes();
      if (id) {
        const idx = clientes.findIndex(x => x.id === id);
        clientes[idx] = { ...clientes[idx], ...data };
        showToast('Cliente atualizado!');
      } else {
        clientes.push({ id: nextId(clientes), ...data });
        showToast('Cliente criado!');
      }
      DB.save('clientes', clientes);
      closeModal();
      renderClientes();
    });
  }
  
  function deleteCliente(id) {
    if (!confirm('Deseja excluir este cliente?')) return;
    const clientes = DB.clientes().filter(c => c.id !== id);
    DB.save('clientes', clientes);
    showToast('Cliente excluído.', 'error');
    renderClientes();
  }
  
  // ---- 5.3 USUÁRIOS ----
  function renderUsuarios() {
    const usuarios = DB.usuarios();
    document.getElementById('page-content').innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-title">Usuários</div>
          <div class="page-subtitle">${usuarios.length} usuário(s) cadastrado(s)</div>
        </div>
        <button class="btn-primary" id="btn-novo-usuario">+ Novo Usuário</button>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Cliente</th><th>Ações</th></tr>
            </thead>
            <tbody id="tb-usuarios">
              ${renderUsuariosRows()}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById('btn-novo-usuario').addEventListener('click', () => openModalUsuario());
  }
  
  function renderUsuariosRows() {
    const u = DB.usuarios();
    if (!u.length) return '<tr class="empty-row"><td colspan="5">Nenhum usuário.</td></tr>';
    return u.map(x => `
      <tr>
        <td><strong>${x.nome}</strong></td>
        <td>${x.email}</td>
        <td>${perfilBadge(x.perfil)}</td>
        <td>${x.clienteId ? getClienteNome(x.clienteId) : '—'}</td>
        <td class="td-actions">
          <button class="btn-edit" onclick="openModalUsuario(${x.id})">Editar</button>
          <button class="btn-danger" onclick="deleteUsuario(${x.id})">Excluir</button>
        </td>
      </tr>
    `).join('');
  }
  
  function openModalUsuario(id = null) {
    const u = id ? DB.usuarios().find(x => x.id === id) : null;
    openModal(u ? 'Editar Usuário' : 'Novo Usuário', `
      <form id="form-usuario" class="form-grid">
        <div class="form-group">
          <label>Nome *</label>
          <input type="text" name="nome" value="${u?.nome || ''}" required placeholder="Nome completo" />
        </div>
        <div class="form-group">
          <label>E-mail *</label>
          <input type="email" name="email" value="${u?.email || ''}" required placeholder="email@empresa.com" />
        </div>
        <div class="form-group">
          <label>Perfil</label>
          <select name="perfil">
            <option value="ADMIN" ${u?.perfil === 'ADMIN' ? 'selected' : ''}>ADMIN</option>
            <option value="SUPORTE" ${u?.perfil === 'SUPORTE' ? 'selected' : ''}>SUPORTE</option>
            <option value="CLIENTE" ${u?.perfil === 'CLIENTE' ? 'selected' : ''}>CLIENTE</option>
          </select>
        </div>
        <div class="form-group">
          <label>Cliente (se perfil CLIENTE)</label>
          <select name="clienteId">
            <option value="">— Nenhum —</option>
            ${clienteOptions(u?.clienteId)}
          </select>
        </div>
        <div class="form-actions full">
          <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
          <button type="submit" class="btn-primary">💾 Salvar</button>
        </div>
      </form>
    `);
    document.getElementById('form-usuario').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = Object.fromEntries(fd.entries());
      data.clienteId = data.clienteId ? parseInt(data.clienteId) : null;
      const usuarios = DB.usuarios();
      if (id) {
        const idx = usuarios.findIndex(x => x.id === id);
        usuarios[idx] = { ...usuarios[idx], ...data };
        showToast('Usuário atualizado!');
      } else {
        usuarios.push({ id: nextId(usuarios), ...data });
        showToast('Usuário criado!');
      }
      DB.save('usuarios', usuarios);
      closeModal();
      renderUsuarios();
    });
  }
  
  function deleteUsuario(id) {
    if (!confirm('Excluir este usuário?')) return;
    DB.save('usuarios', DB.usuarios().filter(u => u.id !== id));
    showToast('Usuário excluído.', 'error');
    renderUsuarios();
  }
  
  // ---- 5.4 SISTEMAS ----
  function renderSistemas() {
    const sistemas = DB.sistemas();
    document.getElementById('page-content').innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-title">Sistemas</div>
          <div class="page-subtitle">${sistemas.length} sistema(s) cadastrado(s)</div>
        </div>
        <button class="btn-primary" id="btn-novo-sistema">+ Novo Sistema</button>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Nome</th><th>Cliente</th><th>Ações</th></tr></thead>
            <tbody>${renderSistemasRows()}</tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById('btn-novo-sistema').addEventListener('click', () => openModalSistema());
  }
  
  function renderSistemasRows() {
    const s = DB.sistemas();
    if (!s.length) return '<tr class="empty-row"><td colspan="3">Nenhum sistema.</td></tr>';
    return s.map(x => `
      <tr>
        <td><strong>${x.nome}</strong></td>
        <td>${getClienteNome(x.clienteId)}</td>
        <td class="td-actions">
          <button class="btn-edit" onclick="openModalSistema(${x.id})">Editar</button>
          <button class="btn-danger" onclick="deleteSistema(${x.id})">Excluir</button>
        </td>
      </tr>
    `).join('');
  }
  
  function openModalSistema(id = null) {
    const s = id ? DB.sistemas().find(x => x.id === id) : null;
    openModal(s ? 'Editar Sistema' : 'Novo Sistema', `
      <form id="form-sistema" class="form-grid cols-1">
        <div class="form-group">
          <label>Nome do Sistema *</label>
          <input type="text" name="nome" value="${s?.nome || ''}" required placeholder="Ex: ERP Core" />
        </div>
        <div class="form-group">
          <label>Cliente *</label>
          <select name="clienteId" required>
            <option value="">— Selecione —</option>
            ${clienteOptions(s?.clienteId)}
          </select>
        </div>
        <div class="form-actions">
          <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
          <button type="submit" class="btn-primary">💾 Salvar</button>
        </div>
      </form>
    `);
    document.getElementById('form-sistema').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = { nome: fd.get('nome'), clienteId: parseInt(fd.get('clienteId')) };
      const sistemas = DB.sistemas();
      if (id) {
        const idx = sistemas.findIndex(x => x.id === id);
        sistemas[idx] = { ...sistemas[idx], ...data };
        showToast('Sistema atualizado!');
      } else {
        sistemas.push({ id: nextId(sistemas), ...data });
        showToast('Sistema criado!');
      }
      DB.save('sistemas', sistemas);
      closeModal();
      renderSistemas();
    });
  }
  
  function deleteSistema(id) {
    if (!confirm('Excluir este sistema?')) return;
    DB.save('sistemas', DB.sistemas().filter(s => s.id !== id));
    showToast('Sistema excluído.', 'error');
    renderSistemas();
  }
  
  // ---- 5.5 MÓDULOS ----
  function renderModulos() {
    const modulos = DB.modulos();
    document.getElementById('page-content').innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-title">Módulos</div>
          <div class="page-subtitle">${modulos.length} módulo(s) cadastrado(s)</div>
        </div>
        <button class="btn-primary" id="btn-novo-modulo">+ Novo Módulo</button>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Nome</th><th>Sistema</th><th>Ações</th></tr></thead>
            <tbody>${renderModulosRows()}</tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById('btn-novo-modulo').addEventListener('click', () => openModalModulo());
  }
  
  function renderModulosRows() {
    const m = DB.modulos();
    if (!m.length) return '<tr class="empty-row"><td colspan="3">Nenhum módulo.</td></tr>';
    return m.map(x => `
      <tr>
        <td><strong>${x.nome}</strong></td>
        <td>${getSistemaNome(x.sistemaId)}</td>
        <td class="td-actions">
          <button class="btn-edit" onclick="openModalModulo(${x.id})">Editar</button>
          <button class="btn-danger" onclick="deleteModulo(${x.id})">Excluir</button>
        </td>
      </tr>
    `).join('');
  }
  
  function openModalModulo(id = null) {
    const m = id ? DB.modulos().find(x => x.id === id) : null;
    openModal(m ? 'Editar Módulo' : 'Novo Módulo', `
      <form id="form-modulo" class="form-grid cols-1">
        <div class="form-group">
          <label>Nome do Módulo *</label>
          <input type="text" name="nome" value="${m?.nome || ''}" required placeholder="Ex: Financeiro" />
        </div>
        <div class="form-group">
          <label>Sistema *</label>
          <select name="sistemaId" required>
            <option value="">— Selecione —</option>
            ${sistemaOptions(m?.sistemaId)}
          </select>
        </div>
        <div class="form-actions">
          <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
          <button type="submit" class="btn-primary">💾 Salvar</button>
        </div>
      </form>
    `);
    document.getElementById('form-modulo').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = { nome: fd.get('nome'), sistemaId: parseInt(fd.get('sistemaId')) };
      const modulos = DB.modulos();
      if (id) {
        const idx = modulos.findIndex(x => x.id === id);
        modulos[idx] = { ...modulos[idx], ...data };
        showToast('Módulo atualizado!');
      } else {
        modulos.push({ id: nextId(modulos), ...data });
        showToast('Módulo criado!');
      }
      DB.save('modulos', modulos);
      closeModal();
      renderModulos();
    });
  }
  
  function deleteModulo(id) {
    if (!confirm('Excluir este módulo?')) return;
    DB.save('modulos', DB.modulos().filter(m => m.id !== id));
    showToast('Módulo excluído.', 'error');
    renderModulos();
  }
  
  // ---- 5.6 TIPOS DE MANUTENÇÃO ----
  function renderTipos() {
    const tipos = DB.tipos();
    document.getElementById('page-content').innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-title">Tipos de Manutenção</div>
          <div class="page-subtitle">${tipos.length} tipo(s) cadastrado(s)</div>
        </div>
        <button class="btn-primary" id="btn-novo-tipo">+ Novo Tipo</button>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Categoria</th><th>Descrição</th><th>Ações</th></tr></thead>
            <tbody>${renderTiposRows()}</tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById('btn-novo-tipo').addEventListener('click', () => openModalTipo());
  }
  
  function renderTiposRows() {
    const t = DB.tipos();
    if (!t.length) return '<tr class="empty-row"><td colspan="3">Nenhum tipo.</td></tr>';
    return t.map(x => `
      <tr>
        <td><strong>${x.categoria}</strong></td>
        <td>${x.descricao}</td>
        <td class="td-actions">
          <button class="btn-edit" onclick="openModalTipo(${x.id})">Editar</button>
          <button class="btn-danger" onclick="deleteTipo(${x.id})">Excluir</button>
        </td>
      </tr>
    `).join('');
  }
  
  function openModalTipo(id = null) {
    const t = id ? DB.tipos().find(x => x.id === id) : null;
    openModal(t ? 'Editar Tipo' : 'Novo Tipo de Manutenção', `
      <form id="form-tipo" class="form-grid cols-1">
        <div class="form-group">
          <label>Categoria *</label>
          <input type="text" name="categoria" value="${t?.categoria || ''}" required placeholder="Ex: Corretiva" />
        </div>
        <div class="form-group">
          <label>Descrição</label>
          <textarea name="descricao" placeholder="Descrição do tipo...">${t?.descricao || ''}</textarea>
        </div>
        <div class="form-actions">
          <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
          <button type="submit" class="btn-primary">💾 Salvar</button>
        </div>
      </form>
    `);
    document.getElementById('form-tipo').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = { categoria: fd.get('categoria'), descricao: fd.get('descricao') };
      const tipos = DB.tipos();
      if (id) {
        const idx = tipos.findIndex(x => x.id === id);
        tipos[idx] = { ...tipos[idx], ...data };
        showToast('Tipo atualizado!');
      } else {
        tipos.push({ id: nextId(tipos), ...data });
        showToast('Tipo criado!');
      }
      DB.save('tipos', tipos);
      closeModal();
      renderTipos();
    });
  }
  
  function deleteTipo(id) {
    if (!confirm('Excluir este tipo?')) return;
    DB.save('tipos', DB.tipos().filter(t => t.id !== id));
    showToast('Tipo excluído.', 'error');
    renderTipos();
  }
  
  // ---- 5.7 CHAMADOS ----
  let filterStatus = '';
  let filterSistema = '';
  
  function renderChamados() {
    const chamados = DB.chamados();
    const sistemas = DB.sistemas();
  
    document.getElementById('page-content').innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-title">Chamados</div>
          <div class="page-subtitle">${chamados.length} chamado(s) no sistema</div>
        </div>
        <button class="btn-primary" id="btn-novo-chamado">+ Novo Chamado</button>
      </div>
  
      <div class="filter-bar">
        <span class="filter-label">Filtros:</span>
        <select id="filter-status">
          <option value="">Todos os Status</option>
          <option value="ABERTO">Aberto</option>
          <option value="EM_ANDAMENTO">Em Andamento</option>
          <option value="AGUARDANDO">Aguardando</option>
          <option value="FECHADO">Fechado</option>
        </select>
        <select id="filter-sistema">
          <option value="">Todos os Sistemas</option>
          ${sistemas.map(s => `<option value="${s.id}">${s.nome}</option>`).join('')}
        </select>
        <button class="btn-secondary" id="btn-clear-filters">Limpar</button>
      </div>
  
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Título</th>
                <th>Status</th>
                <th>Sistema</th>
                <th>Módulo</th>
                <th>Responsável</th>
                <th>Data</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody id="tb-chamados">${renderChamadosRows()}</tbody>
          </table>
        </div>
      </div>
    `;
  
    // Restaurar filtros
    document.getElementById('filter-status').value = filterStatus;
    document.getElementById('filter-sistema').value = filterSistema;
  
    document.getElementById('btn-novo-chamado').addEventListener('click', () => openModalChamado());
    document.getElementById('filter-status').addEventListener('change', e => { filterStatus = e.target.value; document.getElementById('tb-chamados').innerHTML = renderChamadosRows(); });
    document.getElementById('filter-sistema').addEventListener('change', e => { filterSistema = e.target.value; document.getElementById('tb-chamados').innerHTML = renderChamadosRows(); });
    document.getElementById('btn-clear-filters').addEventListener('click', () => {
      filterStatus = ''; filterSistema = '';
      document.getElementById('filter-status').value = '';
      document.getElementById('filter-sistema').value = '';
      document.getElementById('tb-chamados').innerHTML = renderChamadosRows();
    });
  }
  
  function renderChamadosRows() {
    let chamados = DB.chamados();
    if (filterStatus) chamados = chamados.filter(c => c.status === filterStatus);
    if (filterSistema) chamados = chamados.filter(c => c.sistemaId == filterSistema);
    if (!chamados.length) return '<tr class="empty-row"><td colspan="8">Nenhum chamado encontrado.</td></tr>';
    return [...chamados].reverse().map(c => `
      <tr>
        <td><strong>#${c.id}</strong></td>
        <td>${c.titulo}</td>
        <td>${statusBadge(c.status)}</td>
        <td>${getSistemaNome(c.sistemaId)}</td>
        <td>${getModuloNome(c.moduloId)}</td>
        <td>${getUsuarioNome(c.responsavelId)}</td>
        <td>${formatDate(c.data)}</td>
        <td class="td-actions">
          <button class="btn-view" onclick="navigate('chamado_detail',{id:${c.id}})">Ver</button>
          <button class="btn-edit" onclick="openModalChamado(${c.id})">Editar</button>
          <button class="btn-danger" onclick="deleteChamado(${c.id})">Excluir</button>
        </td>
      </tr>
    `).join('');
  }
  
  function openModalChamado(id = null) {
    const c = id ? DB.chamados().find(x => x.id === id) : null;
    openModal(c ? 'Editar Chamado' : 'Novo Chamado', `
      <form id="form-chamado" class="form-grid">
        <div class="form-group full">
          <label>Título *</label>
          <input type="text" name="titulo" value="${c?.titulo || ''}" required placeholder="Descreva o problema brevemente" />
        </div>
        <div class="form-group">
          <label>Sistema *</label>
          <select name="sistemaId" required>
            <option value="">— Selecione —</option>
            ${sistemaOptions(c?.sistemaId)}
          </select>
        </div>
        <div class="form-group">
          <label>Módulo</label>
          <select name="moduloId">
            <option value="">— Selecione —</option>
            ${moduloOptions(c?.moduloId)}
          </select>
        </div>
        <div class="form-group">
          <label>Tipo de Manutenção</label>
          <select name="tipoId">
            <option value="">— Selecione —</option>
            ${tipoOptions(c?.tipoId)}
          </select>
        </div>
        <div class="form-group">
          <label>Responsável</label>
          <select name="responsavelId">
            <option value="">— Selecione —</option>
            ${usuarioOptions(c?.responsavelId)}
          </select>
        </div>
        <div class="form-group">
          <label>Status</label>
          <select name="status">
            <option value="ABERTO" ${c?.status === 'ABERTO' ? 'selected' : ''}>Aberto</option>
            <option value="EM_ANDAMENTO" ${c?.status === 'EM_ANDAMENTO' ? 'selected' : ''}>Em Andamento</option>
            <option value="AGUARDANDO" ${c?.status === 'AGUARDANDO' ? 'selected' : ''}>Aguardando</option>
            <option value="FECHADO" ${c?.status === 'FECHADO' ? 'selected' : ''}>Fechado</option>
          </select>
        </div>
        <div class="form-group">
          <label>Data *</label>
          <input type="date" name="data" value="${c?.data || new Date().toISOString().split('T')[0]}" required />
        </div>
        <div class="form-group full">
          <label>Descrição</label>
          <textarea name="descricao" placeholder="Descreva o problema em detalhes...">${c?.descricao || ''}</textarea>
        </div>
        <div class="form-actions full">
          <button type="button" class="btn-secondary" onclick="closeModal()">Cancelar</button>
          <button type="submit" class="btn-primary">💾 Salvar</button>
        </div>
      </form>
    `);
    document.getElementById('form-chamado').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = Object.fromEntries(fd.entries());
      data.sistemaId = data.sistemaId ? parseInt(data.sistemaId) : null;
      data.moduloId  = data.moduloId  ? parseInt(data.moduloId)  : null;
      data.tipoId    = data.tipoId    ? parseInt(data.tipoId)    : null;
      data.responsavelId = data.responsavelId ? parseInt(data.responsavelId) : null;
      const chamados = DB.chamados();
      if (id) {
        const idx = chamados.findIndex(x => x.id === id);
        chamados[idx] = { ...chamados[idx], ...data };
        showToast('Chamado atualizado!');
      } else {
        const novoId = nextId(chamados);
        chamados.push({ id: novoId, clienteId: null, ...data });
        // Inicializar array de mensagens
        const msgs = DB.mensagens();
        msgs[novoId] = [];
        DB.save('mensagens', msgs);
        showToast('Chamado criado!');
      }
      DB.save('chamados', chamados);
      closeModal();
      renderChamados();
      updateBadge();
    });
  }
  
  function deleteChamado(id) {
    if (!confirm('Excluir este chamado?')) return;
    DB.save('chamados', DB.chamados().filter(c => c.id !== id));
    showToast('Chamado excluído.', 'error');
    renderChamados();
    updateBadge();
  }
  
  // ---- 5.8 DETALHE DO CHAMADO ----
  function renderChamadoDetail(id) {
    const chamados = DB.chamados();
    const c = chamados.find(x => x.id === id);
    if (!c) {
      document.getElementById('page-content').innerHTML = `<p>Chamado não encontrado.</p>`;
      return;
    }
    const mensagens = DB.mensagens();
    const msgs = mensagens[id] || [];
  
    document.getElementById('page-content').innerHTML = `
      <button class="btn-back" onclick="navigate('chamados')">← Voltar aos Chamados</button>
  
      <div class="chamado-detail">
        <!-- CHAT -->
        <div class="chamado-chat">
          <div class="chat-header">
            <div>
              <div class="chat-title">#${c.id} — ${c.titulo}</div>
              <div class="chat-meta">${getSistemaNome(c.sistemaId)} › ${getModuloNome(c.moduloId)} • Aberto em ${formatDate(c.data)}</div>
            </div>
            <div class="chat-actions">
              ${statusBadge(c.status)}
              ${c.status !== 'FECHADO' ? `<button class="btn-primary" id="btn-encerrar">✓ Encerrar</button>` : ''}
              ${c.status === 'ABERTO' ? `<button class="btn-secondary" id="btn-andamento">⚙ Em Andamento</button>` : ''}
            </div>
          </div>
  
          <div class="chat-messages" id="chat-msgs">
            ${msgs.length === 0 ? '<div style="text-align:center;color:var(--text-3);padding:48px 0;font-style:italic;">Nenhuma mensagem ainda. Inicie a conversa!</div>' : ''}
            ${msgs.map(m => renderMsgBubble(m)).join('')}
          </div>
  
          ${c.status !== 'FECHADO' ? `
            <div class="chat-input-area">
              <textarea id="chat-input" placeholder="Digite sua mensagem..." rows="2"></textarea>
              <button class="btn-send" id="btn-enviar-msg">Enviar →</button>
            </div>
          ` : `<div style="text-align:center;padding:14px;color:var(--text-3);font-size:.85rem;">Este chamado está encerrado.</div>`}
        </div>
  
        <!-- INFO -->
        <div class="chamado-info">
          <div class="card info-card-section">
            <div class="card-header"><span class="card-title">Informações</span></div>
            <div class="card-body" style="padding:4px 22px 18px">
              <div class="info-row"><span class="info-row-label">Status</span><span class="info-row-value">${statusBadge(c.status)}</span></div>
              <div class="info-row"><span class="info-row-label">Sistema</span><span class="info-row-value">${getSistemaNome(c.sistemaId)}</span></div>
              <div class="info-row"><span class="info-row-label">Módulo</span><span class="info-row-value">${getModuloNome(c.moduloId)}</span></div>
              <div class="info-row"><span class="info-row-label">Responsável</span><span class="info-row-value">${getUsuarioNome(c.responsavelId)}</span></div>
              <div class="info-row"><span class="info-row-label">Cliente</span><span class="info-row-value">${c.clienteId ? getClienteNome(c.clienteId) : '—'}</span></div>
              <div class="info-row"><span class="info-row-label">Data</span><span class="info-row-value">${formatDate(c.data)}</span></div>
            </div>
          </div>
  
          ${c.descricao ? `
            <div class="card" style="margin-top:16px">
              <div class="card-header"><span class="card-title">Descrição</span></div>
              <div class="card-body"><p style="color:var(--text-2);font-size:.875rem;line-height:1.7">${c.descricao}</p></div>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  
    // Scroll to bottom
    scrollChatToBottom();
  
    // Eventos
    const btnEncerrar = document.getElementById('btn-encerrar');
    if (btnEncerrar) {
      btnEncerrar.addEventListener('click', () => {
        if (!confirm('Encerrar este chamado?')) return;
        updateChamadoStatus(id, 'FECHADO');
      });
    }
    const btnAndamento = document.getElementById('btn-andamento');
    if (btnAndamento) {
      btnAndamento.addEventListener('click', () => updateChamadoStatus(id, 'EM_ANDAMENTO'));
    }
    const btnEnviar = document.getElementById('btn-enviar-msg');
    if (btnEnviar) {
      btnEnviar.addEventListener('click', () => enviarMensagem(id));
      document.getElementById('chat-input').addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviarMensagem(id); }
      });
    }
  }
  
  function renderMsgBubble(m) {
    const side = m.tipo === 'suporte' ? 'msg-right' : 'msg-left';
    const sender = getUsuarioNome(m.usuarioId);
    return `
      <div class="msg ${side}">
        <span class="msg-sender">${sender}</span>
        <div class="msg-bubble">${m.texto}</div>
        <span class="msg-time">${m.data}</span>
      </div>
    `;
  }
  
  function enviarMensagem(chamadoId) {
    const input = document.getElementById('chat-input');
    const texto = input.value.trim();
    if (!texto) return;
  
    const msgs = DB.mensagens();
    if (!msgs[chamadoId]) msgs[chamadoId] = [];
  
    const now = new Date();
    const dataStr = `${now.toLocaleDateString('pt-BR')} ${now.toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'})}`;
  
    const novaMsg = {
      id: (msgs[chamadoId].length || 0) + 1,
      usuarioId: 1, // usuário logado (Admin)
      texto,
      data: dataStr,
      tipo: 'suporte',
    };
  
    msgs[chamadoId].push(novaMsg);
    DB.save('mensagens', msgs);
  
    // Append bubble
    const chatMsgs = document.getElementById('chat-msgs');
    // Remove empty placeholder if present
    const placeholder = chatMsgs.querySelector('div[style]');
    if (placeholder) placeholder.remove();
  
    const bubble = document.createElement('div');
    bubble.innerHTML = renderMsgBubble(novaMsg);
    chatMsgs.appendChild(bubble.firstElementChild);
  
    input.value = '';
    scrollChatToBottom();
    showToast('Mensagem enviada!');
  }
  
  function scrollChatToBottom() {
    const el = document.getElementById('chat-msgs');
    if (el) el.scrollTop = el.scrollHeight;
  }
  
  function updateChamadoStatus(id, novoStatus) {
    const chamados = DB.chamados();
    const idx = chamados.findIndex(x => x.id === id);
    if (idx === -1) return;
    chamados[idx].status = novoStatus;
    DB.save('chamados', chamados);
    updateBadge();
    showToast(`Chamado marcado como: ${novoStatus}`);
    renderChamadoDetail(id);
  }
  
  // =============================================================
  // 6. INICIALIZAÇÃO
  // =============================================================
  
  function init() {
    seedData();
  
    // Tentar restaurar sessão
    if (restoreSession()) {
      showApp();
    } else {
      showLogin();
    }
  
    // LOGIN
    document.getElementById('login-form').addEventListener('submit', e => {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const senha = document.getElementById('login-password').value;
      const err = document.getElementById('login-error');
      if (doLogin(email, senha)) {
        err.classList.add('hidden');
        showApp();
      } else {
        err.classList.remove('hidden');
      }
    });
  
    // LOGOUT
    document.getElementById('btn-logout').addEventListener('click', doLogout);
    document.getElementById('btn-logout-header').addEventListener('click', doLogout);
  
    // SIDEBAR LINKS
    document.querySelectorAll('.nav-item[data-page]').forEach(el => {
      el.addEventListener('click', e => {
        e.preventDefault();
        navigate(el.dataset.page);
      });
    });
  
    // MODAL CLOSE
    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('modal-overlay').addEventListener('click', e => {
      if (e.target === document.getElementById('modal-overlay')) closeModal();
    });
  
    // MOBILE MENU TOGGLE
    document.getElementById('btn-menu-toggle').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
      document.getElementById('sidebar-backdrop').classList.toggle('active');
    });
  
    // Create backdrop element
    const backdrop = document.createElement('div');
    backdrop.id = 'sidebar-backdrop';
    document.body.appendChild(backdrop);
    backdrop.addEventListener('click', closeSidebarMobile);
  }
  
  // Run on DOM ready
  document.addEventListener('DOMContentLoaded', init);