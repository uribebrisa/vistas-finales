// Normalizar claves: quitar tildes y caracteres diacríticos
function normalizeKey(key) {
  try {
    return key.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/\s+/g, '').toLowerCase();
  } catch (e) {
    return key.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '').toLowerCase();
  }
}

// Cargar boletín del alumno al cargar la página
document.addEventListener('DOMContentLoaded', async () => {
  const usuarioStr = localStorage.getItem('usuario');
  if (!usuarioStr) {
    window.location.href = '../alumnado1/alumnado1.html';
    return;
  }

  let usuario;
  try {
    usuario = JSON.parse(usuarioStr);
  } catch {
    localStorage.removeItem('usuario');
    window.location.href = '../alumnado1/alumnado1.html';
    return;
  }

  if (!usuario.idusuario) {
    window.location.href = '../alumnado1/alumnado1.html';
    return;
  }

  try {
    const [materiasRes, boletinRes] = await Promise.all([
      fetch('http://localhost:3000/materias'),
      fetch(`http://localhost:3000/boletin/alumno/${usuario.idusuario}`)
    ]);

    const materiasData = await materiasRes.json();
    const boletin = await boletinRes.json();

    if (!materiasRes.ok) throw new Error('Error materias');
    if (!boletinRes.ok) throw new Error(boletin.error || 'Error boletín');

    const materias = materiasData
      .map(m => ({ id: m.id_materias, nombre: m.nombre }))
      .sort((a, b) => a.id - b.id);

    mostrarBoletin(boletin, materias);
  } catch (_) {
    alert('Error de conexión');
  }
});

function mostrarBoletin(boletin, materias) {
  const nombreEl = document.getElementById('nombreAlumno');
  if (nombreEl) {
    nombreEl.textContent = `Alumno/a: ${boletin.alumno.apellido} ${boletin.alumno.nombre}`;
  }

  const notasPorMateria = {};
  materias.forEach(m => {
    notasPorMateria[m.id] = {
      id: m.id,
      nombre: m.nombre,
      '1-1': '-',
      '1-2': '-',
      '1-3': '-',
      '2-1': '-',
      '2-2': '-',
      '2-3': '-'
    };
  });

  (boletin.notas || []).forEach(nota => {
    const key = `${nota.cuatrimestre}-${nota.informe}`;
    if (notasPorMateria[nota.id_materia]) {
      notasPorMateria[nota.id_materia][key] = nota.nota;
    }
  });

  const tbody = document.getElementById('tablaNotas');
  if (!tbody) return;
  tbody.innerHTML = '';

  Object.values(notasPorMateria)
    .sort((a, b) => a.id - b.id)
    .forEach(materia => {
      const fila = document.createElement('tr');
      fila.innerHTML = `
        <td>${materia.nombre}</td>
        <td>${materia['1-1']}</td>
        <td>${materia['1-2']}</td>
        <td><strong>${materia['1-3']}</strong></td>
        <td>${materia['2-1']}</td>
        <td>${materia['2-2']}</td>
        <td><strong>${materia['2-3']}</strong></td>
      `;
      tbody.appendChild(fila);
    });
}
