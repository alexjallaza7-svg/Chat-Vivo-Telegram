/**
 * CONFIGURACIÓN DE TELEGRAM
 * Estas credenciales permiten la conexión bidireccional entre la web y Telegram.
 */
const TELEGRAM_BOT_TOKEN = '8331603561:AAFUV92MdVH-FNsx-jqOeRdbj1JQkbBTA7w';
const TELEGRAM_CHAT_ID = '6887891432';

// Elementos del DOM
const chatBox = document.getElementById('chat-box');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const botNameElement = document.getElementById('bot-name');
const botLogoElement = document.getElementById('bot-logo');

let lastUpdateId = 0; // Control de mensajes para evitar duplicados

/**
 * SINCRONIZACIÓN CON TELEGRAM API
 * Obtiene el nombre y la foto real del bot para una experiencia de "Chat en Vivo".
 */
async function syncBotInfo() {
    try {
        const meRes = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getMe`);
        const meData = await meRes.json();
        
        if (meData.ok) {
            const bot = meData.result;
            botNameElement.innerText = bot.first_name || 'Chicken Garden';
            
            const photosRes = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getUserProfilePhotos?user_id=${bot.id}`);
            const photosData = await photosRes.json();
            
            if (photosData.ok && photosData.result.total_count > 0) {
                const fileId = photosData.result.photos[0][0].file_id;
                const fileRes = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getFile?file_id=${fileId}`);
                const fileData = await fileRes.json();
                
                if (fileData.ok) {
                    const filePath = fileData.result.file_path;
                    const photoUrl = `https://api.telegram.org/file/bot${TELEGRAM_BOT_TOKEN}/${filePath}`;
                    botLogoElement.innerHTML = `<img src="${photoUrl}" alt="Bot Logo">`;
                }
            }
        }
    } catch (error) {
        console.error('Error de sincronización:', error);
    }
}

/**
 * CONEXIÓN "SOCKET" (LONG POLLING)
 * Esta función simula un socket revisando actualizaciones de la API cada 3 segundos.
 * Permite recibir respuestas del dueño desde el celular al chat web.
 */
async function fetchUpdates() {
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getUpdates?offset=${lastUpdateId + 1}`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.ok && data.result.length > 0) {
            data.result.forEach(update => {
                lastUpdateId = update.update_id;
                
                if (update.message) {
                    const text = update.message.text;
                    const senderId = update.message.chat.id.toString();
                    
                    // Procesar Comandos Automáticos
                    const commandResponse = processCommand(text);
                    if (commandResponse) {
                        sendToTelegram(commandResponse, senderId);
                    }

                    // Si el dueño responde desde Telegram, mostrarlo en la Web
                    if (senderId === TELEGRAM_CHAT_ID && !text.startsWith('/')) {
                        addMessage(text, 'bot');
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error en el canal de comunicación:', error);
    }
}

// Iniciar procesos
syncBotInfo();
setInterval(fetchUpdates, 3000); // Frecuencia del canal de comunicación

/**
 * GESTIÓN DE MENSAJES
 */
function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message');
    messageDiv.classList.add(sender === 'user' ? 'user-message' : 'bot-message');
    messageDiv.innerHTML = text.replace(/\n/g, '<br>'); // Formatear saltos de línea
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

/**
 * ENVÍO DE DATOS A TELEGRAM
 */
async function sendToTelegram(message, targetChatId = TELEGRAM_CHAT_ID) {
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    const payload = {
        chat_id: targetChatId,
        text: message.startsWith('/') ? message : `🍗 *Chicken Garden - Nuevo Mensaje:*\n\n${message}`,
        parse_mode: 'Markdown'
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        return (await response.json()).ok;
    } catch (error) {
        console.error('Error de envío:', error);
        return false;
    }
}

/**
 * DICCIONARIO DE COMANDOS (BOT CEREBRO)
 */
const COMMANDS = {
    '/start': '¡Bienvenido a **Chicken Garden**! 🍗🌿\nUsa /menu para ver la carta o escríbenos tu consulta.',
    '/menu': '📜 **Nuestro Menú:**\n1. Pollo a la Brasa - $XX\n2. Combo Familiar - $XX\n3. Salchipapas - $XX\n\n¿Qué deseas pedir?',
    '/promos': '🔥 **Ofertas:**\n- Martes 2x1 en Pollos.\n- 15% desc. en Combos.',
    '/ubicacion': '📍 Calle Principal 123, Ciudad.',
    '/horario': '⏰ 12:00 PM - 10:00 PM'
};

function processCommand(message) {
    const cmd = message.toLowerCase().split(' ')[0];
    return COMMANDS[cmd] || null;
}

/**
 * INTERACCIÓN DEL FORMULARIO
 */
chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const message = userInput.value.trim();
    if (!message) return;

    addMessage(message, 'user');
    userInput.value = '';

    const commandResponse = processCommand(message);
    if (commandResponse) {
        setTimeout(() => addMessage(commandResponse, 'bot'), 500);
    }

    // Indicador visual de envío
    const typing = document.createElement('div');
    typing.classList.add('message', 'bot-message');
    typing.innerText = 'Enviando...';
    chatBox.appendChild(typing);

    const success = await sendToTelegram(message);
    chatBox.removeChild(typing);

    if (!commandResponse && success) {
        addMessage('Mensaje enviado a la tienda. Espera nuestra respuesta.', 'bot');
    }
});
