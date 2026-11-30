// CONFIGURACIÓN DEL PROYECTO
// Pega aquí el enlace directo al Google Sheets que alojará las tablas de datos.
const APP_CONFIG = {
  logoPath: './logo.png',
  googleSheetsUrl: 'https://docs.google.com/spreadsheets/d/1VDRVoeQsMRhwC5pcOMM1iNl9oqof_mhiFB0iZK6EdTs/edit?usp=drivesdk'
};

const products = [
  { name: 'Bowl de pollo teriyaki', price: 28500 },
  { name: 'Hamburguesa Mesa Clara', price: 26000 },
  { name: 'Limonada de coco', price: 9000 },
  { name: 'Papas criollas', price: 8500 },
  { name: 'Brownie con helado', price: 12000 }
];

const demoOrders = [
  { id: 104, customer: 'Mesa 4 · Ana Pérez', time: '12:42 p. m.', items: [{ name: 'Bowl de pollo teriyaki', qty: 2, price: 28500, note: 'Uno sin cebolla' }, { name: 'Limonada de coco', qty: 2, price: 9000, note: '' }], delivered: false, paid: false, cash: 0, transfer: 0 },
  { id: 103, customer: 'Mesa 7 · Carlos Rojas', time: '12:35 p. m.', items: [{ name: 'Hamburguesa Mesa Clara', qty: 1, price: 26000, note: 'Sin salsas' }, { name: 'Papas criollas', qty: 1, price: 8500, note: '' }], delivered: false, paid: true, cash: 34500, transfer: 0 },
  { id: 102, customer: 'Para llevar · Laura', time: '12:19 p. m.', items: [{ name: 'Bowl de pollo teriyaki', qty: 1, price: 28500, note: 'Agregar aguacate' }], delivered: true, paid: false, cash: 0, transfer: 0 },
  { id: 101, customer: 'Mesa 2 · Felipe', time: '12:04 p. m.', items: [{ name: 'Hamburguesa Mesa Clara', qty: 2, price: 26000, note: 'Una sin tomate' }, { name: 'Brownie con helado', qty: 1, price: 12000, note: '' }], delivered: true, paid: true, cash: 64000, transfer: 0 }
];

let orders = JSON.parse(localStorage.getItem('mesa-orders-v1') || 'null') || demoOrders;
let currentFilter = 'all';
let activePaymentOrder = null;
let lineCount = 0;
const money = value => `$ ${new Intl.NumberFormat('es-CO').format(value)}`;
const totalOf = order => order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
const orderGrid = document.getElementById('order-grid');

function setupBranding() {
  const logo = document.getElementById('brand-logo');
  const fallback = document.getElementById('brand-fallback');
  logo.src = APP_CONFIG.logoPath;
  logo.addEventListener('load', () => { logo.classList.add('loaded'); fallback.classList.add('hidden'); });
  logo.addEventListener('error', () => { logo.classList.add('hidden'); fallback.classList.remove('hidden'); });
  const sheetsLink = document.getElementById('sheets-link');
  const validLink = /^https?:\/\//i.test(APP_CONFIG.googleSheetsUrl);
  if (validLink) sheetsLink.href = APP_CONFIG.googleSheetsUrl;
  else { sheetsLink.classList.add('is-disabled'); sheetsLink.title = 'Configura APP_CONFIG.googleSheetsUrl en app.js'; sheetsLink.addEventListener('click', event => event.preventDefault()); }
}

function save() { localStorage.setItem('mesa-orders-v1', JSON.stringify(orders)); }
function statusFor(order) { if (order.delivered && order.paid) return ['Pagado', 'green']; if (order.paid) return ['Cobrado · por entregar', 'purple']; if (order.delivered) return ['Entregado · por cobrar', 'orange']; return ['Por entregar', 'orange']; }
function renderStats() {
  const active = orders.filter(order => !order.delivered || !order.paid);
  document.getElementById('stat-delivery').textContent = orders.filter(order => !order.delivered).length;
  document.getElementById('stat-payment').textContent = orders.filter(order => !order.paid).length;
  document.getElementById('stat-balance').textContent = money(orders.filter(order => !order.paid).reduce((sum, order) => sum + totalOf(order), 0));
  document.getElementById('stat-sales').textContent = money(orders.filter(order => order.paid).reduce((sum, order) => sum + totalOf(order), 0));
  document.querySelector('[data-filter="all"] span').textContent = active.length;
  document.querySelector('[data-filter="delivery"] span').textContent = orders.filter(order => !order.delivered).length;
  document.querySelector('[data-filter="payment"] span').textContent = orders.filter(order => !order.paid).length;
  document.querySelector('[data-filter="done"] span').textContent = orders.filter(order => order.delivered && order.paid).length;
}
function visibleOrders() {
  const search = document.getElementById('search-input').value.trim().toLowerCase();
  return orders.filter(order => {
    const matches = !search || `${order.id} ${order.customer}`.toLowerCase().includes(search);
    const filter = currentFilter === 'all' ? !order.delivered || !order.paid : currentFilter === 'delivery' ? !order.delivered : currentFilter === 'payment' ? !order.paid : order.delivered && order.paid;
    return matches && filter;
  });
}
function renderOrders() {
  const visible = visibleOrders();
  orderGrid.innerHTML = visible.length ? visible.map(order => {
    const [status, tone] = statusFor(order);
    return `<article class="order-card"><div class="order-top"><div><span class="order-id">#${order.id}</span><span class="order-time">${order.time}</span></div><span class="status-pill ${tone}">${status}</span></div><div class="customer">${order.customer}</div><div class="order-items">${order.items.map(item => `<div class="order-line"><div class="order-line-info"><strong>${item.qty} × ${item.name}</strong>${item.note ? `<small>↳ ${item.note}</small>` : ''}</div><span class="order-line-price">${money(item.qty * item.price)}</span></div>`).join('')}</div><div class="order-foot"><div><span class="total-label">Total</span><strong class="order-total">${money(totalOf(order))}</strong></div><div class="order-actions">${!order.paid ? `<button class="mini-button" data-edit="${order.id}">Editar</button><button class="mini-button primary-mini" data-pay="${order.id}">Cobrar</button>` : '<span class="status-pill green">✓ Cobrado</span>'}${!order.delivered ? `<button class="mini-button" data-deliver="${order.id}" title="Marcar entregado">Entregar</button>` : ''}</div></div></article>`;
  }).join('') : '<div class="empty-state">No hay pedidos en esta vista.</div>';
  renderStats();
}
function addLine(item = {}) {
  lineCount += 1;
  const row = document.createElement('div'); row.className = 'order-form-line'; row.dataset.line = lineCount;
  row.innerHTML = `<label class="field-label">Producto<select class="line-product" required>${products.map(p => `<option value="${p.name}" ${p.name === item.name ? 'selected' : ''}>${p.name}</option>`).join('')}</select></label><label class="field-label">Cantidad<input class="line-qty" type="number" min="1" max="99" value="${item.qty || 1}" required /></label><label class="field-label note-field">Observación<input class="line-note" placeholder="Ej. Sin salsas" value="${item.note || ''}" /></label><button type="button" class="remove-line" aria-label="Quitar producto">×</button>`;
  row.querySelector('.remove-line').addEventListener('click', () => { row.remove(); updateModalTotal(); });
  row.querySelector('.line-product').addEventListener('change', updateModalTotal); row.querySelector('.line-qty').addEventListener('input', updateModalTotal);
  document.getElementById('order-lines').appendChild(row); updateModalTotal();
}
function updateModalTotal() { const total = [...document.querySelectorAll('.order-form-line')].reduce((sum, row) => { const product = products.find(p => p.name === row.querySelector('.line-product').value); return sum + (product?.price || 0) * Number(row.querySelector('.line-qty').value || 0); }, 0); document.getElementById('modal-total').textContent = money(total); }
function openOrderModal(order) { document.getElementById('order-modal').classList.remove('hidden'); document.getElementById('order-lines').innerHTML = ''; document.getElementById('customer-input').value = order?.customer || ''; document.getElementById('modal-title').textContent = order ? `Editar pedido #${order.id}` : 'Nuevo pedido'; document.getElementById('order-form').dataset.editing = order?.id || ''; (order?.items || [{}]).forEach(addLine); }
function openPayment(order) { activePaymentOrder = order; document.getElementById('payment-modal').classList.remove('hidden'); document.getElementById('payment-context').textContent = `Pedido #${order.id} · ${order.customer}`; document.getElementById('payment-total').textContent = money(totalOf(order)); document.getElementById('cash-input').value = order.cash || totalOf(order); document.getElementById('transfer-input').value = order.transfer || 0; validatePayment(); }
function closeModals() { document.querySelectorAll('.modal-backdrop').forEach(modal => modal.classList.add('hidden')); activePaymentOrder = null; }
function validatePayment() { const total = activePaymentOrder ? totalOf(activePaymentOrder) : 0; const cash = Number(document.getElementById('cash-input').value || 0); const transfer = Number(document.getElementById('transfer-input').value || 0); const valid = cash + transfer === total && cash >= 0 && transfer >= 0 && Number.isInteger(cash) && Number.isInteger(transfer); const message = document.getElementById('payment-validation'); message.textContent = valid ? 'El cobro coincide con el total del pedido.' : `Pendiente por distribuir: ${money(Math.max(total - cash - transfer, 0))}`; message.className = `payment-validation ${valid ? 'good' : 'bad'}`; document.getElementById('confirm-payment').disabled = !valid; document.getElementById('confirm-payment').style.opacity = valid ? '1' : '.55'; return valid; }

document.querySelectorAll('.view-tab').forEach(tab => tab.addEventListener('click', () => { document.querySelectorAll('.view-tab').forEach(t => t.classList.remove('active')); tab.classList.add('active'); currentFilter = tab.dataset.filter; renderOrders(); }));
document.getElementById('search-input').addEventListener('input', renderOrders); document.getElementById('refresh-button').addEventListener('click', renderOrders);
document.getElementById('new-order-button').addEventListener('click', () => openOrderModal()); document.getElementById('add-line').addEventListener('click', () => addLine());
document.querySelectorAll('[data-close-modal]').forEach(button => button.addEventListener('click', closeModals));
document.getElementById('cash-input').addEventListener('input', () => { const total = totalOf(activePaymentOrder); document.getElementById('transfer-input').value = Math.max(total - Number(document.getElementById('cash-input').value || 0), 0); validatePayment(); });
document.getElementById('transfer-input').addEventListener('input', validatePayment);
document.getElementById('confirm-payment').addEventListener('click', () => { if (!activePaymentOrder || !validatePayment()) return; activePaymentOrder.paid = true; activePaymentOrder.cash = Number(document.getElementById('cash-input').value || 0); activePaymentOrder.transfer = Number(document.getElementById('transfer-input').value || 0); save(); closeModals(); renderOrders(); });
document.getElementById('order-form').addEventListener('submit', event => { event.preventDefault(); const rows = [...document.querySelectorAll('.order-form-line')]; if (!rows.length) return; const items = rows.map(row => { const name = row.querySelector('.line-product').value; const product = products.find(p => p.name === name); return { name, price: product.price, qty: Number(row.querySelector('.line-qty').value), note: row.querySelector('.line-note').value.trim() }; }); const editing = Number(event.currentTarget.dataset.editing); const customer = document.getElementById('customer-input').value.trim(); if (!customer || items.some(item => item.qty < 1 || item.qty > 99)) return; if (editing) { const order = orders.find(item => item.id === editing); order.customer = customer; order.items = items; order.time = 'Editado ahora'; if (items.length) order.delivered = false; } else { const nextId = Math.max(...orders.map(order => order.id), 100) + 1; orders.unshift({ id: nextId, customer, time: 'Ahora', items, delivered: false, paid: false, cash: 0, transfer: 0 }); } save(); closeModals(); renderOrders(); });
orderGrid.addEventListener('click', event => { const button = event.target.closest('button'); if (!button) return; const id = Number(button.dataset.pay || button.dataset.edit || button.dataset.deliver); const order = orders.find(item => item.id === id); if (!order) return; if (button.dataset.pay) openPayment(order); if (button.dataset.edit) openOrderModal(order); if (button.dataset.deliver) { order.delivered = true; save(); renderOrders(); } });
document.querySelectorAll('.nav-item').forEach(item => item.addEventListener('click', () => { document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active')); item.classList.add('active'); const module = item.dataset.module; const label = item.textContent.trim(); document.getElementById('page-kicker').textContent = label; document.getElementById('page-title').textContent = label; const placeholder = document.getElementById('module-placeholder'); const content = document.getElementById('module-content'); if (module === 'pedidos') { content.classList.remove('hidden'); placeholder.classList.add('hidden'); document.getElementById('new-order-button').classList.remove('hidden'); document.getElementById('page-subtitle').textContent = 'Mantén el servicio en movimiento y no pierdas ningún detalle.'; return; } content.classList.add('hidden'); document.getElementById('new-order-button').classList.add('hidden'); placeholder.classList.remove('hidden'); document.getElementById('page-subtitle').textContent = 'Aquí podrás centralizar la información y tomar mejores decisiones.'; const copy = { ventas: ['Resumen de ventas','Convierte tus pedidos cobrados en una lectura clara del desempeño del día.',['Ventas del día','Ticket promedio','Productos más vendidos']], inventario: ['Inventario','Controla existencias, costos unitarios y alertas de stock mínimo.',['Stock disponible','Alertas de reposición','Valor del inventario']], costos: ['Costos','Registra insumos, desechables, mercancía y costos fijos del negocio.',['Costos variables','Costos fijos','Costos de producción']], precios: ['Precios de venta','Define precios, margen y porcentaje de contribución por producto.',['Productos activos','Margen promedio','Contribución']], egresos: ['Egresos','Registra compras y gastos con el detalle de cada producto.',['Registrar egreso','Categorías','Egresos del período']] }[module]; placeholder.innerHTML = `<h2>${copy[0]}</h2><p>${copy[1]}</p><div class="placeholder-grid">${copy[2].map((title, index) => `<div class="placeholder-box"><strong>${title}</strong><span>${index === 0 ? 'Listo para configurar en el siguiente paso del MVP.' : 'Indicador disponible al conectar la información del negocio.'}</span></div>`).join('')}</div>`; }));
setupBranding();
renderOrders();
