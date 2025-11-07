// Normalizar claves: quitar tildes y caracteres diacríticos
function normalizeKey(key) {
  try {
    return key.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/\s+/g, '').toLowerCase();
  } catch (e) {
    return key.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '').toLowerCase();
  }
}

async function cargarMaterias() {
  try {
    const response = await fetch('http://localhost:3000/materias');
    if (!response.ok) throw new Error('Error al cargar materias');

    const materias = await response.json();
    console.log('📚 Materias cargadas:', materias);

    // Ordenar materias por ID
    materias.sort((a, b) => a.id_materias - b.id_materias);

    const tbody = document.getElementById('tbodyNotas');
    tbody.innerHTML = ''; // Limpiar contenido previo

    // Generar una fila por cada materia
    materias.forEach(materia => {
      const fila = document.createElement('tr');
      fila.innerHTML = `
        <td>${materia.nombre}</td>
        <td><input type="text" data-materia="${materia.id_materias}" data-cuatrimestre="1" data-informe="1" placeholder="-"></td>
        <td><input type="text" data-materia="${materia.id_materias}" data-cuatrimestre="1" data-informe="2" placeholder="-"></td>
        <td><input type="text" data-materia="${materia.id_materias}" data-cuatrimestre="1" data-informe="3" placeholder="-"></td>
        <td><input type="text" data-materia="${materia.id_materias}" data-cuatrimestre="2" data-informe="1" placeholder="-"></td>
        <td><input type="text" data-materia="${materia.id_materias}" data-cuatrimestre="2" data-informe="2" placeholder="-"></td>
        <td><input type="text" data-materia="${materia.id_materias}" data-cuatrimestre="2" data-informe="3" placeholder="-"></td>
      `;
      tbody.appendChild(fila);
    });

    console.log('✅ Tabla generada con', materias.length, 'materias');

  } catch (error) {
    console.error('❌ Error al cargar materias:', error);
    alert('Error al cargar las materias. Verifica que el servidor esté funcionando.');
  }
}

// Poblar select de alumnos al cargar
async function cargarAlumnos() {
  try {
    const response = await fetch('http://localhost:3000/base');
    const alumnos = await response.json();

    const select = document.getElementById('alumnoSelect');
    select.innerHTML = '<option value="">-- Seleccione un alumno --</option>';

    alumnos.forEach(alumno => {
      const option = document.createElement('option');
      option.value = alumno.idusuario;
      option.textContent = `${alumno.apellido} ${alumno.nombre} (DNI: ${alumno.dni})`;
      select.appendChild(option);
    });

    console.log('✅ Alumnos cargados:', alumnos.length);
  } catch (error) {
    console.error('❌ Error al cargar alumnos:', error);
  }
}

document.addEventListener('DOMContentLoaded', cargarAlumnos);
document.addEventListener('DOMContentLoaded', cargarMaterias);

// Manejar envío del formulario: construir payload estructurado
document.getElementById('formNotas').addEventListener('submit', async (e) => {
  e.preventDefault();

  const alumnoId = document.getElementById('alumnoSelect').value;
  if (!alumnoId) {
    alert('Por favor selecciona un alumno');
    return;
  }

  const inputs = document.querySelectorAll('input[data-materia]');
  const notas = [];

  inputs.forEach(input => {
    const valor = input.value.trim();
    if (valor !== '') {
      notas.push({
        id_materia: parseInt(input.dataset.materia),
        cuatrimestre: parseInt(input.dataset.cuatrimestre),
        informe: parseInt(input.dataset.informe),
        nota_valor: parseFloat(valor)
      });
    }
  });

  if (notas.length === 0) {
    alert('No se ingresaron notas');
    return;
  }

  console.log('📤 Enviando:', { usuario_id: alumnoId, notas });

  try {
    const response = await fetch('http://localhost:3000/alumnado/notas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        usuario_id: parseInt(alumnoId),
        notas: notas
      })
    });

    const data = await response.json();

    if (response.ok) {
      alert(`✅ ${data.message || 'Notas registradas correctamente'}`);
      // Limpiar inputs
      inputs.forEach(input => input.value = '');
    } else {
      alert(`❌ Error: ${data.error}`);
    }
  } catch (error) {
    console.error('❌ Error:', error);
    alert('Error de conexión con el servidor');
  }
});

// Búsqueda por término (autocomplete)
document.getElementById('busquedaUsuario').addEventListener('input', async (e) => {
  const termino = e.target.value.trim();
  const lista = document.getElementById('resultadosUsuario');

  if (termino.length < 2) { lista.innerHTML = ''; return; }

  try {
    const res = await fetch(`http://localhost:3000/base/buscar?termino=${encodeURIComponent(termino)}`);
    const usuarios = await res.json();

    lista.innerHTML = '';
    usuarios.forEach(usuario => {
      const item = document.createElement('li');
      item.textContent = `${usuario.nombre} ${usuario.apellido} (${usuario.dni})`;
      item.dataset.id = usuario.idusuario;

      item.addEventListener('click', () => {
        document.getElementById('alumnoSelect').value = usuario.idusuario;
        lista.innerHTML = '';
      });

      lista.appendChild(item);
    });
  } catch (error) {
    console.error('Error al buscar usuarios:', error);
    lista.innerHTML = '<li>Error al buscar</li>';
  }
});

document.getElementById('alumnoSelect').addEventListener('change', () => {
  const userID = document.getElementById('alumnoSelect').value.trim();
  return userID;
});
