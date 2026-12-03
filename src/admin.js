import { productos as productosIniciales } from './productos.js';

const DRAFT_STORAGE_KEY = 'christore_admin_draft';

const CATEGORIAS = {
  audifonos: 'Audífonos',
  carga: 'Carga y Energía',
  bolsos: 'Bolsos Tech',
  accesorios: 'Accesorios',
};

let listaProductos = loadDraft();
let editingId = null;
let pendingDeleteId = null;
let adminSearch = '';
let previewObjectUrl = null;

function cloneProducts(items) {
  return items.map((p) => ({
    ...p,
    variantes: Array.isArray(p.variantes) ? [...p.variantes] : [],
  }));
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Usar los datos base si falla localStorage
  }
  return cloneProducts(productosIniciales);
}

function saveDraft() {
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(listaProductos));
  } catch {
    // Ignorar si localStorage está bloqueado
  }
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function showFeedback(msg) {
  const el = document.getElementById('admin-feedback');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => {
    el.classList.add('hidden');
  }, 3000);
}

function generateProductosJsContent() {
  const cleanList = listaProductos.map((p) => ({
    id: p.id,
    nombre: p.nombre,
    marca: p.marca,
    categoria: p.categoria,
    categoriaLabel: p.categoriaLabel || CATEGORIAS[p.categoria] || 'Accesorios',
    precio: Number(p.precio) || 0,
    imagen: p.imagen || '',
    svgTipo: p.svgTipo || '',
    nota: p.nota || '',
    descripcion: p.descripcion || '',
    variantes: Array.isArray(p.variantes) && p.variantes.length > 0 ? p.variantes : ['Detal (1 unidad)'],
    varianteDefault:
      p.varianteDefault ||
      (Array.isArray(p.variantes) && p.variantes[0]) ||
      'Detal (1 unidad)',
    destacado: Boolean(p.destacado),
  }));

  return [
    '// Catálogo de productos CHRISTORE',
    '// Archivo generado desde el panel local admin.html',
    '',
    `export const productos = ${JSON.stringify(cleanList, null, 2)};`,
    '',
  ].join('\n');
}

function downloadProductosJs() {
  const content = generateProductosJsContent();
  const blob = new Blob([content], { type: 'application/javascript;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'productos.js';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showFeedback('Descargado productos.js — reemplaza el archivo en src/productos.js');
}

function renderAdminList() {
  const container = document.getElementById('admin-product-list');
  const countEl = document.getElementById('admin-count');
  if (!container) return;

  if (countEl) {
    countEl.textContent = `${listaProductos.length} productos`;
  }

  const filtered = listaProductos.filter((p) => {
    if (!adminSearch) return true;
    const text = `${p.nombre} ${p.marca} ${p.categoriaLabel} ${p.id}`.toLowerCase();
    return text.includes(adminSearch.toLowerCase());
  });

  container.innerHTML = '';

  if (filtered.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'admin-empty';
    empty.textContent = 'No hay productos que coincidan con tu búsqueda.';
    container.appendChild(empty);
    return;
  }

  filtered.forEach((product) => {
    const row = document.createElement('div');
    row.className =
      editingId === product.id ? 'admin-item active' : 'admin-item';

    const main = document.createElement('div');
    main.className = 'admin-item-info';

    const meta = document.createElement('p');
    meta.className = 'admin-item-meta';
    meta.textContent = `${product.marca} · ${product.categoriaLabel}${
      product.destacado ? ' · Destacado en inicio' : ''
    }`;

    const title = document.createElement('p');
    title.className = 'admin-item-title';
    title.textContent = product.nombre;

    const pathLine = document.createElement('p');
    pathLine.className = 'admin-item-path';
    pathLine.textContent = product.imagen || 'Sin ruta de imagen (usa icono)';

    main.append(meta, title, pathLine);

    const right = document.createElement('div');
    right.className = 'admin-item-actions';

    const price = document.createElement('span');
    price.className = 'admin-item-price';
    price.textContent = `$${Number(product.precio).toLocaleString('en-US')}`;

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn-small';
    editBtn.textContent = 'Editar';
    editBtn.addEventListener('click', () => loadProductIntoForm(product));

    const dupBtn = document.createElement('button');
    dupBtn.type = 'button';
    dupBtn.className = 'btn-small';
    dupBtn.textContent = 'Duplicar';
    dupBtn.addEventListener('click', () => duplicateProduct(product));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className =
      pendingDeleteId === product.id ? 'btn-small btn-danger-confirm' : 'btn-small btn-danger';
    delBtn.textContent = pendingDeleteId === product.id ? '¿Confirmar?' : 'Eliminar';
    delBtn.addEventListener('click', () => {
      if (pendingDeleteId === product.id) {
        listaProductos = listaProductos.filter((p) => p.id !== product.id);
        pendingDeleteId = null;
        if (editingId === product.id) {
          resetForm();
        }
        saveDraft();
        renderAdminList();
        showFeedback('Producto eliminado de la lista.');
      } else {
        pendingDeleteId = product.id;
        renderAdminList();
      }
    });

    right.append(price, editBtn, dupBtn, delBtn);
    row.append(main, right);
    container.appendChild(row);
  });
}

function duplicateProduct(product) {
  const newId = `${product.id}-copia-${Date.now().toString().slice(-4)}`;
  const copy = {
    ...product,
    id: newId,
    nombre: `${product.nombre} (Copia)`,
    variantes: [...(product.variantes || [])],
    destacado: false,
  };
  listaProductos.push(copy);
  saveDraft();
  renderAdminList();
  loadProductIntoForm(copy);
  showFeedback('Producto duplicado. Ya puedes editarlo.');
}

function resetForm() {
  editingId = null;
  pendingDeleteId = null;
  const form = document.getElementById('product-form');
  if (form) form.reset();

  const heading = document.getElementById('form-heading');
  const submitBtn = document.getElementById('form-submit-btn');
  const cancelBtn = document.getElementById('form-cancel-btn');
  const previewBox = document.getElementById('admin-img-preview');

  if (heading) heading.textContent = 'Nuevo producto';
  if (submitBtn) submitBtn.textContent = 'Agregar producto';
  if (cancelBtn) cancelBtn.classList.add('hidden');
  if (previewBox) previewBox.classList.add('hidden');

  if (previewObjectUrl) {
    URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = null;
  }

  renderAdminList();
}

function loadProductIntoForm(product) {
  editingId = product.id;
  pendingDeleteId = null;

  document.getElementById('field-nombre').value = product.nombre || '';
  document.getElementById('field-id').value = product.id || '';
  document.getElementById('field-marca').value = product.marca || '';
  document.getElementById('field-categoria').value = product.categoria || 'audifonos';
  document.getElementById('field-precio').value = String(product.precio ?? '');
  document.getElementById('field-imagen').value = product.imagen || '';
  document.getElementById('field-nota').value = product.nota || '';
  document.getElementById('field-descripcion').value = product.descripcion || '';
  document.getElementById('field-variantes').value = (product.variantes || []).join(', ');
  document.getElementById('field-variante-default').value = product.varianteDefault || '';
  document.getElementById('field-destacado').checked = Boolean(product.destacado);

  const heading = document.getElementById('form-heading');
  const submitBtn = document.getElementById('form-submit-btn');
  const cancelBtn = document.getElementById('form-cancel-btn');

  if (heading) heading.textContent = `Editando: ${product.nombre}`;
  if (submitBtn) submitBtn.textContent = 'Guardar cambios';
  if (cancelBtn) cancelBtn.classList.remove('hidden');

  updateImagePreview(product.imagen);
  renderAdminList();
}

function updateImagePreview(src) {
  const box = document.getElementById('admin-img-preview');
  const img = document.getElementById('admin-img-el');
  if (!box || !img) return;

  if (!src) {
    box.classList.add('hidden');
    return;
  }
  img.src = src;
  box.classList.remove('hidden');
  img.onerror = () => {
    box.classList.add('hidden');
  };
}

function handleFormSubmit(e) {
  e.preventDefault();

  const nombre = document.getElementById('field-nombre').value.trim();
  const idRaw = document.getElementById('field-id').value.trim();
  const marca = document.getElementById('field-marca').value.trim() || 'CHRISTORE';
  const categoria = document.getElementById('field-categoria').value;
  const precio = Number(document.getElementById('field-precio').value);
  const imagen = document.getElementById('field-imagen').value.trim();
  const nota = document.getElementById('field-nota').value.trim();
  const descripcion = document.getElementById('field-descripcion').value.trim();
  const variantesRaw = document.getElementById('field-variantes').value;
  const varianteDefaultRaw = document.getElementById('field-variante-default').value.trim();
  const destacado = document.getElementById('field-destacado').checked;

  if (!nombre || Number.isNaN(precio) || precio < 0) {
    showFeedback('Completa el nombre y un precio válido en USD.');
    return;
  }

  const variantes = variantesRaw
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
  if (variantes.length === 0) {
    variantes.push('Detal (1 unidad)');
  }
  const varianteDefault = varianteDefaultRaw || variantes[0];

  const existing = editingId ? listaProductos.find((p) => p.id === editingId) : null;
  const id = idRaw || slugify(nombre) || `prod-${Date.now()}`;

  const itemData = {
    id,
    nombre,
    marca,
    categoria,
    categoriaLabel: CATEGORIAS[categoria] || 'Accesorios',
    precio,
    imagen,
    svgTipo: existing ? existing.svgTipo || '' : '',
    nota: nota || 'Disponible · Mayor y detal',
    descripcion: descripcion || nombre,
    variantes,
    varianteDefault,
    destacado,
  };

  if (editingId) {
    listaProductos = listaProductos.map((p) => (p.id === editingId ? itemData : p));
    showFeedback(`Cambios guardados en "${nombre}".`);
  } else {
    if (listaProductos.some((p) => p.id === id)) {
      itemData.id = `${id}-${Date.now().toString().slice(-3)}`;
    }
    listaProductos.push(itemData);
    showFeedback(`"${nombre}" agregado a la lista.`);
  }

  saveDraft();
  resetForm();
}

function initAdmin() {
  renderAdminList();

  document.getElementById('btn-download-js')?.addEventListener('click', downloadProductosJs);
  document.getElementById('btn-download-js-2')?.addEventListener('click', downloadProductosJs);

  document.getElementById('btn-copy-js')?.addEventListener('click', async () => {
    const code = generateProductosJsContent();
    try {
      await navigator.clipboard.writeText(code);
      showFeedback('Código de productos.js copiado al portapapeles.');
    } catch {
      showFeedback('Usa el botón "Descargar productos.js".');
    }
  });

  document.getElementById('btn-new-product')?.addEventListener('click', resetForm);
  document.getElementById('form-cancel-btn')?.addEventListener('click', resetForm);

  document.getElementById('btn-reset-original')?.addEventListener('click', () => {
    listaProductos = cloneProducts(productosIniciales);
    saveDraft();
    resetForm();
    showFeedback('Lista restaurada según el archivo src/productos.js actual.');
  });

  document.getElementById('admin-search')?.addEventListener('input', (e) => {
    adminSearch = e.target.value.trim();
    renderAdminList();
  });

  document.getElementById('product-form')?.addEventListener('submit', handleFormSubmit);

  const nombreInput = document.getElementById('field-nombre');
  const idInput = document.getElementById('field-id');
  nombreInput?.addEventListener('input', () => {
    if (!editingId && idInput) {
      idInput.value = slugify(nombreInput.value);
    }
  });

  document.getElementById('field-imagen')?.addEventListener('input', (e) => {
    updateImagePreview(e.target.value.trim());
  });

  document.getElementById('field-imagen-file')?.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const imagenInput = document.getElementById('field-imagen');
    if (imagenInput) {
      imagenInput.value = `./imagenes/${file.name}`;
    }
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
    }
    previewObjectUrl = URL.createObjectURL(file);
    updateImagePreview(previewObjectUrl);
    showFeedback(`Ruta asignada: ./imagenes/${file.name} (guarda esa foto en la carpeta imagenes)`);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAdmin);
} else {
  initAdmin();
}
