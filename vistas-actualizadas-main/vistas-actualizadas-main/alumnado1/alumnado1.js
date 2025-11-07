// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', () => {
    const formulario = document.getElementById('inicio');

    if (!formulario) {
        console.error('No se encontró el formulario con id="inicio"');
        return;
    }

    formulario.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Obtener valores de los campos
        const apellidoInput = document.getElementById('apellido');
        const dniInput = document.getElementById('dni');

        if (!apellidoInput || !dniInput) {
            console.error('No se encontraron los campos apellido o dni');
            alert('Error en el formulario');
            return;
        }

        const apellido = apellidoInput.value.trim();
        const dni = dniInput.value.trim();

        // Validación
        if (!apellido || !dni) {
            alert('Por favor complete todos los campos');
            return;
        }

        try {
            console.log('Intentando iniciar sesión con:', { apellido, dni });

            const response = await fetch('http://localhost:3000/boletin/iniciarsesion', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ apellido, dni })
            });

            const data = await response.json();
            console.log('Respuesta del servidor:', data);

            if (response.ok && data.usuario) {
                // GUARDAR USUARIO EN LOCALSTORAGE
                localStorage.setItem('usuario', JSON.stringify(data.usuario));
                console.log('✅ Usuario guardado en localStorage:', data.usuario);

                // Verificar roles especiales
                if (data.usuario.dni === '123456' || data.usuario.apellido.toLowerCase() === 'admin') {
                    alert('Bienvenido administrador');
                    window.location.href = '../administrador/administrador.html';
                } else if (data.usuario.dni === '456789' || data.usuario.apellido.toLowerCase() === 'alumnado') {
                    alert('Bienvenido al sistema de alumnado');
                    window.location.href = '../alumnado/alumnado.html';
                } else {
                    // Usuario estudiante normal
                    alert(`Bienvenido ${data.usuario.nombre} ${data.usuario.apellido}`);
                    window.location.href = '../estudiante/estudiante.html';
                }
            } else {
                alert(data.error || 'Apellido o DNI incorrectos');
            }

        } catch (error) {
            console.error('Error al iniciar sesión:', error);
            alert('Error de conexión con el servidor.');
        }
    });
});

document.getElementById('formlogin').addEventListener('submit', async (e) => {
  e.preventDefault();

  const apellido = document.getElementById('loginapellido').value.trim();
  const dni = document.getElementById('logindni').value.trim();

  if (!apellido || !dni) {
    alert('Por favor, complete todos los campos');
    return;
  }

  try {
    const response = await fetch('http://localhost:3000/boletin/iniciarsesion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apellido, dni })
    });

    const data = await response.json();

    if (response.ok) {
      // GUARDAR USUARIO EN LOCALSTORAGE
      localStorage.setItem('usuario', JSON.stringify(data.usuario));

      alert('Inicio de sesión exitoso');
      // Redirigir al perfil del estudiante
      window.location.href = '../estudiante/estudiante.html';
    } else {
      alert(data.error || 'Error al iniciar sesión');
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Error de conexión con el servidor');
  }
});
