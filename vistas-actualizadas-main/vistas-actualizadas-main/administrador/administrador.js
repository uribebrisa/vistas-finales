async function cargarDatosAlumnos() {
    try {
        const response = await fetch('http://localhost:3000/base');
        
        if (!response.ok) {
            throw new Error('Error al ingresar como usuario');
        }


        const alumnos = await response.json();

        const tablaBody = document.getElementById('clienteTable');
        
    
        tablaBody.innerHTML = '';
        
    
        alumnos.forEach(alumno => {
        
            const fila = document.createElement('tr');
            
            
            fila.innerHTML = `
                <td>${alumno.nombre || ''}</td>
                <td>${alumno.apellido || ''}</td>
                <td>${alumno.dni || ''}</td>
                <td>

                    <button onclick="modificarAlumno(${alumno.idusuario})">Modificar</button>
                    <button onclick="eliminarAlumno(${alumno.idusuario})">Eliminar</button>
                </td>
            `;
            
        
            tablaBody.appendChild(fila);
        });

    } catch (error) {
        console.error('Error al ingresar los datos:', error);
    
        const tablaBody = document.getElementById('clienteTable');
        tablaBody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: red;">
                    Error al registrarse.
                </td>
            </tr>
        `;
    }
}

// Función para agregar un nuevo alumno
async function agregarAlumno(datosAlumno) {
    try {
        const response = await fetch('http://localhost:3000/base', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosAlumno)
        });

        if (!response.ok) {
            throw new Error('Error al agregar el alumno');
        }

        // Recargar los datos de la tabla
        await cargarDatosAlumnos();
        
        // Limpiar el formulario si existe
        const form = document.getElementById('formAlumno');
        if (form) form.reset();

    } catch (error) {
        console.error('Error al agregar alumno:', error);
        alert('Error al agregar el alumno. Por favor, intente nuevamente.');
    }
}

// Función para ver el boletín de un alumno
async function verBoletin(idAlumno) {
    // Implementar la lógica para mostrar el boletín
    // Por ejemplo, redirigir a una página de boletín con el ID del alumno
    window.location.href = `boletin.html?id=${idAlumno}`;
}

// Función para modificar un alumno
async function modificarAlumno(idAlumno) {

    // Aquí puedes implementar la lógica para modificar
    // Por ejemplo, mostrar un modal con un formulario
    const alumno = await obtenerDatosAlumno(idAlumno);
    if (alumno) {
        // Mostrar formulario de edición con los datos del alumno
        mostrarFormularioEdicion(alumno);
    }
}

// Función para eliminar un alumno
async function eliminarAlumno(idAlumno) {
    if (confirm('¿Está seguro que desea eliminar este alumno?')) {
        try {
            const response = await fetch(`http://localhost:3000/base/${idAlumno}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error('Error al eliminar el alumno');
            }

            // Recargar los datos de la tabla
            await cargarDatosAlumnos();

        } catch (error) {
            console.error('Error al eliminar alumno:', error);
            alert('Error al eliminar el alumno. Por favor, intente nuevamente.');
        }
    }
}

// Función auxiliar para obtener datos de un alumno específico
async function obtenerDatosAlumno(idAlumno) {
    try {
        const response = await fetch(`http://localhost:3000/base/${idAlumno}`);
        if (!response.ok) throw new Error('Error al obtener datos del alumno');
        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        return null;
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Cargar los datos iniciales
    cargarDatosAlumnos();

    // Agregar event listener para el formulario si existe
    const formAlumno = document.getElementById('formAlumno');
    if (formAlumno) {
        formAlumno.addEventListener('submit', async (e) => {
            e.preventDefault();
            const datosAlumno = {
                nombre: formAlumno.nombre.value,
                apellido: formAlumno.apellido.value,
                dni: formAlumno.dni.value
            };
            await agregarAlumno(datosAlumno);
        });
    }
});
// Muestra un formulario emergente para editar los datos
function mostrarFormularioEdicion(alumno) {
    const nuevoNombre = prompt("Modificar nombre:", alumno.nombre);
    const nuevoApellido = prompt("Modificar apellido:", alumno.apellido);
    const nuevoDni = prompt("Modificar DNI:", alumno.dni);

    if (nuevoNombre && nuevoApellido && nuevoDni) {
        actualizarAlumno(alumno.idusuario, {
            nombre: nuevoNombre,
            apellido: nuevoApellido,
            dni: nuevoDni
        });
    }
}

// Envía la actualización al backend
async function actualizarAlumno(id, datosActualizados) {
    try {
        const response = await fetch(`http://localhost:3000/base/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosActualizados)
        });

        if (!response.ok) throw new Error('Error al actualizar el alumno');

        alert('Alumno modificado correctamente');
        await cargarDatosAlumnos(); // Recarga la tabla

    } catch (error) {
        console.error('Error al actualizar alumno:', error);
        alert('Error al modificar el alumno.');
    }
}

        