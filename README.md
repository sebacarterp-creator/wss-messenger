# WSS Messenger

Mensajería del turno al estilo de los 2000, con reporte de **trabajo en solitario**:
cada trabajador en turno se reporta cada cierto tiempo, recibe un aviso 5 minutos antes,
y si no se reporta a tiempo se alerta al trabajador y a los supervisores.

- App instalable (PWA) para Android e iPhone, con notificaciones push.
- Datos en Supabase (tablas `msn_*`), temporizador cada minuto con `pg_cron` y envío de push con la Edge Function `msn-push`.

> Es un apoyo al protocolo de trabajo en solitario, no lo reemplaza.
