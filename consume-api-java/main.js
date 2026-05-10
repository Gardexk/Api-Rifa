$(document).ready(() => {
    const API_URL = 'http://localhost:9090';
    let participantes = [];

    const showMessage = (message, type = 'success') => {
        $('#messages')
            .removeClass('alert-success alert-danger alert-warning')
            .addClass(`alert-${type}`)
            .html(message)
            .css('display', 'block');

        setTimeout(() => $('#messages').fadeOut(), 3000);
    };

    const getFormData = () => ({
        boleto: $('#boleto').val().trim(),
        nombre: $('#nombre').val().trim(),
        apellidos: $('#apellidos').val().trim(),
        telefono: $('#telefono').val().trim(),
        correo: $('#correo').val().trim()
    });

    const clearForm = () => {
        $('#id').val('');
        $('#boleto').val('');
        $('#nombre').val('');
        $('#apellidos').val('');
        $('#telefono').val('');
        $('#correo').val('');
        $('#agregar').show();
        $('#editar, #cancelar').hide();
    };

    const renderTable = () => {
        const rows = participantes.map((element) => `
            <tr>
                <td>${element.boleto}</td>
                <td>${element.nombre}</td>
                <td>${element.apellidos}</td>
                <td>${element.telefono}</td>
                <td>${element.correo}</td>
                <td>
                    <button class="btn btn-primary btn-sm btneditar" data-id="${element.id}">Editar</button>
                    <button class="btn btn-danger btn-sm btneliminar" data-id="${element.id}">Eliminar</button>
                </td>
            </tr>
        `).join('');

        $('#tbody').html(rows || '<tr><td colspan="6">No hay participantes registrados.</td></tr>');
    };

    const list = () => {
        $.ajax({
            url: `${API_URL}/participantes`,
            type: 'GET',
            dataType: 'json',
            success: (res) => {
                participantes = res;
                renderTable();
            },
            error: () => showMessage('No se pudo conectar con la API.', 'danger')
        });
    };

    const save = () => {
        $('#agregar').on('click', () => {
            $.ajax({
                url: `${API_URL}/guardar`,
                contentType: 'application/json',
                type: 'POST',
                data: JSON.stringify(getFormData()),
                dataType: 'json',
                success: () => {
                    showMessage('Participante registrado.');
                    clearForm();
                    list();
                },
                error: (xhr) => showMessage(xhr.responseJSON?.error || 'No se pudo registrar.', 'danger')
            });
        });
    };

    const edit = () => {
        $(document).on('click', '.btneditar', function () {
            const id = Number($(this).data('id'));
            const participante = participantes.find((item) => item.id === id);

            if (!participante) return;

            $('#id').val(participante.id);
            $('#boleto').val(participante.boleto);
            $('#nombre').val(participante.nombre);
            $('#apellidos').val(participante.apellidos);
            $('#telefono').val(participante.telefono);
            $('#correo').val(participante.correo);
            $('#agregar').hide();
            $('#editar, #cancelar').show();
        });

        $('#editar').on('click', () => {
            const id = $('#id').val();

            $.ajax({
                url: `${API_URL}/actualizar/${id}`,
                contentType: 'application/json',
                type: 'PUT',
                data: JSON.stringify(getFormData()),
                dataType: 'json',
                success: () => {
                    showMessage('Participante actualizado.');
                    clearForm();
                    list();
                },
                error: (xhr) => showMessage(xhr.responseJSON?.error || 'No se pudo actualizar.', 'danger')
            });
        });

        $('#cancelar').on('click', clearForm);
    };

    const random = () => {
        $('#elegir').on('click', () => {
            $.ajax({
                url: `${API_URL}/ganador`,
                type: 'GET',
                dataType: 'json',
                success: (ganador) => {
                    alert(`El ganador del sorteo es: ${ganador.nombre} ${ganador.apellidos}, con el numero de boleto: ${ganador.boleto}`);
                },
                error: (xhr) => showMessage(xhr.responseJSON?.error || 'No se pudo elegir ganador.', 'warning')
            });
        });
    };

    const remove = () => {
        $(document).on('click', '.btneliminar', function () {
            const id = $(this).data('id');

            if (!confirm('Desea eliminar al participante?')) return;

            $.ajax({
                url: `${API_URL}/eliminar/${id}`,
                type: 'DELETE',
                dataType: 'json',
                success: () => {
                    showMessage('Participante eliminado.');
                    clearForm();
                    list();
                },
                error: (xhr) => showMessage(xhr.responseJSON?.error || 'No se pudo eliminar.', 'danger')
            });
        });
    };

    list();
    save();
    edit();
    random();
    remove();
});
