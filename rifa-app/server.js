const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Estado de los números
let numberStates = {};
for (let i = 1; i <= 48; i++) {
    numberStates[i] = 'available';
}

// Servir archivos estáticos
app.use(express.static('public'));

// Servir index.html en la raíz
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Conexiones activas
let clients = [];

wss.on('connection', (ws) => {
    console.log('Cliente conectado');
    clients.push(ws);
    
    // Enviar estado actual al cliente que se conecta
    ws.send(JSON.stringify({ type: 'state', data: numberStates }));
    
    // Recibir cambios del cliente
    ws.on('message', (message) => {
        const msg = JSON.parse(message);
        
        if (msg.type === 'update') {
            const { number, state } = msg;
            numberStates[number] = state;
            
            // Enviar a todos los clientes
            clients.forEach(client => {
                if (client.readyState === WebSocket.OPEN) {
                    client.send(JSON.stringify({ 
                        type: 'update', 
                        number, 
                        state 
                    }));
                }
            });
        }
    });
    
    ws.on('close', () => {
        clients = clients.filter(c => c !== ws);
        console.log('Cliente desconectado');
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});
