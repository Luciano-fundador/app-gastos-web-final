let grupoID = null;
let usuario = {};
const registroDiv = document.getElementById('registro');
const principalDiv = document.getElementById('principal');
const nombreInput = document.getElementById('nombre');
const apellidoInput = document.getElementById('apellido');
const crearGrupoBtn = document.getElementById('crearGrupo');
const unirseGrupoBtn = document.getElementById('unirseGrupo');
const gastosDiv = document.getElementById('gastos');
const agregarGastoBtn = document.getElementById('agregarGasto');
const mesTerminadoBtn = document.getElementById('mesTerminado');
const totalGastosDiv = document.getElementById('totalGastos');
const detalleSemanaDiv = document.getElementById('detalleSemana');

const db = firebase.database();

// Crear grupo
crearGrupoBtn.addEventListener('click', () => {
  const nombre = nombreInput.value.trim();
  const apellido = apellidoInput.value.trim();
  if(!nombre || !apellido) return alert('Completa tu nombre y apellido');
  usuario = {nombre, apellido};
  grupoID = 'grupo_' + Date.now();
  db.ref('grupos/' + grupoID).set({creador: nombre + ' ' + apellido, gastos: {}});
  mostrarPrincipal();
  alert('Grupo creado! Envia este ID a tus amigos: ' + grupoID);
});

// Unirse a grupo
unirseGrupoBtn.addEventListener('click', () => {
  const grupo = prompt('Ingresa el ID del grupo');
  if(!grupo) return;
  grupoID = grupo;
  const nombre = nombreInput.value.trim();
  const apellido = apellidoInput.value.trim();
  if(!nombre || !apellido) return alert('Completa tu nombre y apellido');
  usuario = {nombre, apellido};
  mostrarPrincipal();
});

// Mostrar principal
function mostrarPrincipal(){
  registroDiv.classList.add('hidden');
  principalDiv.classList.remove('hidden');
  cargarGastos();
}

// Cargar gastos desde Firebase
function cargarGastos(){
  const gastosRef = db.ref('grupos/' + grupoID + '/gastos');
  gastosRef.on('value', snapshot => {
    gastosDiv.innerHTML = '';
    const gastos = snapshot.val() || {};
    for(const key in gastos){
      agregarFilaGasto(key, gastos[key].nombre, gastos[key].valor, gastos[key].fecha);
    }
  });
}

// Agregar fila de gasto
function agregarFilaGasto(id, nombre='', valor=0, fecha=''){
  const div = document.createElement('div');
  div.className = 'grid-row';
  div.innerHTML = `
    <input type='text' value='${nombre}' class='nombreGasto'>
    <input type='number' value='${valor}' class='valorGasto'>
  `;
  gastosDiv.appendChild(div);

  div.querySelector('.nombreGasto').addEventListener('input', () => guardarGastos());
  div.querySelector('.valorGasto').addEventListener('input', () => guardarGastos());
}

// Botón agregar gasto
agregarGastoBtn.addEventListener('click', () => {
  const id = 'gasto_' + Date.now();
  const fecha = new Date().toISOString();
  db.ref('grupos/' + grupoID + '/gastos/' + id).set({nombre:'', valor:0, fecha});
});

// Guardar cambios en Firebase
function guardarGastos(){
  const filas = gastosDiv.querySelectorAll('div');
  const gastos = {};
  filas.forEach((fila, index) => {
    const nombre = fila.querySelector('.nombreGasto').value;
    const valor = parseFloat(fila.querySelector('.valorGasto').value) || 0;
    const fecha = new Date().toISOString();
    gastos['gasto_'+index] = {nombre, valor, fecha};
  });
  db.ref('grupos/' + grupoID + '/gastos').set(gastos);
}

// Botón mes terminado
mesTerminadoBtn.addEventListener('click', () => {
  const filas = gastosDiv.querySelectorAll('div');
  let total = 0;
  let gastoPorDia = {};
  filas.forEach(fila => {
    const valor = parseFloat(fila.querySelector('.valorGasto').value) || 0;
    total += valor;
    const fecha = new Date();
    const dia = fecha.getDay() + 1;
    gastoPorDia[dia] = (gastoPorDia[dia]||0) + valor;
  });
  totalGastosDiv.innerText = total;

  let resumen = '';
  for(let i=1;i<=7;i++){
    resumen += `Día ${i}: ${gastoPorDia[i]||0}<br>`;
  }
  detalleSemanaDiv.innerHTML = resumen;
});