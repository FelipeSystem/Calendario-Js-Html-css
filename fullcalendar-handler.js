// Script para gestión de citas con FullCalendar
let calendar;
let selectedEvent = null;
let modalCita;
let modalConfirmacionCorreo;
document.addEventListener('DOMContentLoaded', function() {
    var calendarEl = document.getElementById('calendar');
    modalCita = new bootstrap.Modal(document.getElementById('modalCita'));
    modalConfirmacionCorreo = new bootstrap.Modal(document.getElementById('modalConfirmacionCorreo'));

    // Definir feriados (formato YYYY-MM-DD)
    const feriados = [
        '2024-07-04', // ejemplo: 4 de julio
        '2024-12-25', // ejemplo: navidad
        // Agrega más fechas aquí
    ];

    calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'timeGridDay',
        selectable: true,
        editable: true,
        showNonCurrentDates: false,
        fixedWeekCount: false,
        dayMaxEventRows: true,
        views: {
            dayGridMonth: {
                weekCount: 5
            }
        },
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay'
        },
        dateClick: function(info) {
            document.getElementById('modal-fecha').value = info.dateStr;
            document.getElementById('form-modal-cita').reset();
            modalCita.show();
        },
        eventContent: function(arg) {
            let estado = arg.event.extendedProps.estado || '';
            let html = `<div class='d-flex justify-content-between align-items-center w-100'>
                <span class='text-truncate'>${arg.event.title}</span>
                <span class='d-flex gap-1'>
                    <button class='btn btn-sm btn-outline-success btn-confirmar-evento' title='Confirmar'><i class='bi bi-check-lg'></i></button>
                    <button class='btn btn-sm btn-outline-danger btn-cancelar-evento' title='Cancelar'><i class='bi bi-trash'></i></button>
                </span>
            </div>`;
            return { html: html };
        },
        eventClick: function(info) {
            selectedEvent = info.event;
        },
        dayCellDidMount: function(arg) {
            const dateStr = arg.date.toISOString().slice(0,10);
            if (feriados.includes(dateStr)) {
                arg.el.classList.add('fc-day-holiday');
            }
        },
        events: []
    });
    calendar.render();

    document.getElementById('btn-modal-aceptar').onclick = function() {
        const nombre = document.getElementById('modal-nombre').value;
        const detalle = document.getElementById('modal-detalle').value;
        const fecha = document.getElementById('modal-fecha').value;
        const hora = document.getElementById('modal-hora').value;
        if(nombre && detalle && fecha && hora) {
            // Combinar fecha y hora en formato ISO
            const start = fecha + 'T' + hora;
            calendar.addEvent({
                title: nombre + ' - ' + detalle,
                start: start
            });
            modalCita.hide();
        }
    };

    document.getElementById('calendar').addEventListener('click', function(e) {
        if(e.target.closest('.btn-confirmar-evento')) {
            let el = e.target.closest('.fc-event');
            let event = FullCalendar.getEventByIdFromElement(calendar, el);
            if(event) {
                event.setExtendedProp('estado', 'confirmada');
                event.setProp('backgroundColor', 'green');
                modalConfirmacionCorreo.show();
            }
        }
        if(e.target.closest('.btn-cancelar-evento')) {
            let el = e.target.closest('.fc-event');
            let event = FullCalendar.getEventByIdFromElement(calendar, el);
            if(event) {
                event.remove();
            }
        }
    });
});

// Helper para obtener el evento desde el elemento
FullCalendar.getEventByIdFromElement = function(calendar, el) {
    if (!el) return null;
    let eventApi = null;
    let allEvents = calendar.getEvents();
    for (let ev of allEvents) {
        if (ev._def && el.innerText.includes(ev.title)) {
            eventApi = ev;
            break;
        }
    }
    return eventApi;
};
