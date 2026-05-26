# Chicken Garden - Chat en Vivo (Telegram Bot Integration)

Este proyecto es una interfaz gráfica de **Chat en Vivo** desarrollada con HTML, CSS y JavaScript, integrada con la API de Telegram para funcionar como un sistema de atención al cliente en tiempo real.

## 🚀 Funcionalidades
- **Interfaz Responsiva**: Diseño moderno y adaptado a dispositivos móviles.
- **Sincronización Automática**: Obtiene el nombre y la foto de perfil del bot directamente desde Telegram.
- **Conexión "Socket" (Polling)**: Implementa un sistema de comunicación bidireccional que permite recibir respuestas desde Telegram en el chat web sin recargar la página.
- **Bot Inteligente**: Responde automáticamente a comandos como `/menu`, `/promos`, `/ubicacion` y `/horario`.

## 🛠️ Tecnologías Utilizadas
- **HTML5**: Estructura semántica.
- **CSS3**: Estilos personalizados, Flexbox y animaciones.
- **JavaScript (Vanilla)**: Lógica de conexión con la API de Telegram (Fetch API).
- **Telegram Bot API**: Como motor de mensajería y almacenamiento.

## 📁 Estructura del Proyecto
- `index.html`: Estructura principal del chat.
- `style.css`: Hoja de estilos y diseño visual.
- `script.js`: Cerebro del proyecto, gestiona el envío y recepción de mensajes.

## ⚙️ Configuración (Para el profesor)
El proyecto utiliza un sistema de **Long Polling** para simular un socket. Esto permite que el chat web "escuche" los mensajes que el dueño de la pollería envía desde su celular a través de Telegram.

1. Abre `index.html` en cualquier navegador.
2. Escribe un mensaje desde la web; llegará al bot de Telegram configurado.
3. Responde desde la app de Telegram; el mensaje aparecerá automáticamente en la web en menos de 3 segundos.

---
*Proyecto desarrollado para la tarea de Interfaz Gráfica y Conexión con Telegram.*
