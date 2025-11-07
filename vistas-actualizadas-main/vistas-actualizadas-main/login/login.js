// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('formlogin');
    
    if (!form) {
        console.error('No se encontró el formulario con id "formlogin"');
        return;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Obtener los valores de los campos
        const nombre = document.getElementById('loginnombres')?.value?.trim();
        const apellido = document.getElementById('loginapellido')?.value?.trim();
        const dni = document.getElementById('logindni')?.value?.trim();

        // Validar que todos los campos tengan valor
        if (!nombre || !apellido || !dni) {
            alert('Por favor complete todos los campos');
            return;
        }

        // Crear el objeto con los datos
        const datos = { nombre, apellido, dni };

        try {
            console.log('Enviando datos:', datos); // Para debug

            const response = await fetch('http://localhost:3000/boletin/registrarse', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(datos)
            });

            const responseData = await response.json();

            if (response.ok) {
                alert('Usuario registrado exitosamente');
                form.reset();
                window.location.href = '../alumnado1/alumnado1.html';
     
            } else {
                alert('Error al registrar: ' + (responseData.error || 'Error desconocido'));
            }
        } catch (error) {
            console.error('Error de conexión:', error);
            alert('Error de conexión. Asegúrese de que el servidor esté funcionando.');
        }
    });
});



