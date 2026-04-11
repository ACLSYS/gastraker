const btnCalcular  = document.getElementById('btnCalcular');
const btnGuardar   = document.getElementById('btnGuardar');
const btnLimpiar   = document.getElementById('btnLimpiar');
const secResultado = document.getElementById('resultado');

// ── CALCULAR ──────────────────────────────────────────
btnCalcular.addEventListener('click', () => {

  const capacidad = parseFloat(document.getElementById('capacidad').value);
  const precio    = parseFloat(document.getElementById('precio').value);
  const antes     = parseFloat(document.getElementById('antes').value);
  const despues   = parseFloat(document.getElementById('despues').value);
  const cobrado   = parseFloat(document.getElementById('cobrado').value);

  if (isNaN(capacidad) || isNaN(precio) || isNaN(antes) || isNaN(despues)) {
    alert('Por favor llena los campos obligatorios.');
    return;
  }

  if (despues <= antes) {
    alert('La aguja DESPUÉS debe ser mayor que ANTES.');
    return;
  }

  const litrosAntes    = (antes / 100) * capacidad;
  const litrosDespues  = (despues / 100) * capacidad;
  const litrosLlenados = litrosDespues - litrosAntes;
  const esperado       = litrosLlenados * precio;

  document.getElementById('rLitros').textContent   = litrosLlenados.toFixed(2) + ' L';
  document.getElementById('rEsperado').textContent = '$' + esperado.toFixed(2) + ' MXN';

  const alerta = document.getElementById('alerta');

  if (isNaN(cobrado)) {
    document.getElementById('rCobrado').textContent    = 'No ingresado';
    document.getElementById('rDiferencia').textContent = '—';
    alerta.textContent = '💡 Debes pagar: $' + esperado.toFixed(2) + ' MXN';
    alerta.className   = 'alerta verde';
  } else {
    const diferencia = cobrado - esperado;
    document.getElementById('rCobrado').textContent    = '$' + cobrado.toFixed(2) + ' MXN';
    document.getElementById('rDiferencia').textContent = '$' + Math.abs(diferencia).toFixed(2) + ' MXN';

    if (diferencia > 1) {
      alerta.textContent = '⚠️ Te cobraron $' + diferencia.toFixed(2) + ' MXN DE MÁS';
      alerta.className   = 'alerta rojo';
    } else if (diferencia < -1) {
      alerta.textContent = '✅ Te cobraron $' + Math.abs(diferencia).toFixed(2) + ' MXN DE MENOS';
      alerta.className   = 'alerta verde';
    } else {
      alerta.textContent = '✅ El cobro es correcto';
      alerta.className   = 'alerta verde';
    }
  }

  secResultado.style.display = 'block';
});

// ── GUARDAR EN HISTORIAL ──────────────────────────────
btnGuardar.addEventListener('click', () => {

  const registro = {
    fecha      : new Date().toLocaleDateString('es-MX', { day:'2-digit', month:'short', year:'numeric' }),
    antes      : document.getElementById('antes').value + '%',
    despues    : document.getElementById('despues').value + '%',
    litros     : document.getElementById('rLitros').textContent,
    esperado   : document.getElementById('rEsperado').textContent,
    cobrado    : document.getElementById('rCobrado').textContent,
    diferencia : document.getElementById('rDiferencia').textContent,
  };

  const historial = JSON.parse(localStorage.getItem('gasHistorial') || '[]');
  historial.unshift(registro);
  localStorage.setItem('gasHistorial', JSON.stringify(historial));

  renderHistorial();
  alert('✅ Guardado en historial');
});

// ── RENDERIZAR HISTORIAL ──────────────────────────────
function renderHistorial() {
  const historial  = JSON.parse(localStorage.getItem('gasHistorial') || '[]');
  const contenedor = document.getElementById('historial');

  if (historial.length === 0) {
    contenedor.innerHTML = '<p class="vacio">Sin registros aún.</p>';
    return;
  }

  contenedor.innerHTML = historial.map(r => `
    <div class="registro">
      <p class="fecha">📅 ${r.fecha}</p>
      <p>🔽 Antes: ${r.antes} → 🔼 Después: ${r.despues}</p>
      <p>💧 Litros llenados: ${r.litros}</p>
      <p>💰 Debía pagar: ${r.esperado}</p>
      <p>🧾 Cobrado: ${r.cobrado}</p>
      <p>📊 Diferencia: ${r.diferencia}</p>
    </div>
  `).join('');
}

// ── BORRAR HISTORIAL ──────────────────────────────────
btnLimpiar.addEventListener('click', () => {
  if (confirm('¿Seguro que quieres borrar todo el historial?')) {
    localStorage.removeItem('gasHistorial');
    renderHistorial();
  }
});

// ── RECORDAR PRECIO Y CAPACIDAD ───────────────────────
const inputCapacidad = document.getElementById('capacidad');
const inputPrecio    = document.getElementById('precio');

if (localStorage.getItem('capacidad')) {
  inputCapacidad.value = localStorage.getItem('capacidad');
}
if (localStorage.getItem('precio')) {
  inputPrecio.value = localStorage.getItem('precio');
}

inputCapacidad.addEventListener('change', () => {
  localStorage.setItem('capacidad', inputCapacidad.value);
});

inputPrecio.addEventListener('change', () => {
  localStorage.setItem('precio', inputPrecio.value);
});
// ── SIMULADOR ─────────────────────────────────────────
document.getElementById('btnSimular').addEventListener('click', () => {

  const capacidad  = parseFloat(document.getElementById('capacidad').value);
  const precio     = parseFloat(document.getElementById('precio').value);
  const simAntes   = parseFloat(document.getElementById('simAntes').value);
  const simLitros  = parseFloat(document.getElementById('simLitros').value);

  if (isNaN(capacidad) || isNaN(precio) || isNaN(simAntes) || isNaN(simLitros)) {
    alert('Llena todos los campos del simulador.');
    return;
  }

  const litrosActuales  = (simAntes / 100) * capacidad;
  const litrosDespues   = litrosActuales + simLitros;
  const agujaFinal      = (litrosDespues / capacidad) * 100;
  const costo           = simLitros * precio;

  document.getElementById('sLitrosActuales').textContent = litrosActuales.toFixed(2) + ' L';
  document.getElementById('sLitrosDespues').textContent  = litrosDespues.toFixed(2) + ' L';
  document.getElementById('sAgujaFinal').textContent     = agujaFinal.toFixed(1) + '%';
  document.getElementById('sCosto').textContent          = '$' + costo.toFixed(2) + ' MXN';

  if (agujaFinal > 85) {
    document.getElementById('sAgujaFinal').textContent += ' ⚠️ Excede límite seguro (85%)';
  }

  document.getElementById('simResultado').style.display = 'block';
});
// ── INICIAR ───────────────────────────────────────────
renderHistorial();