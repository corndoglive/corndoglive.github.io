const statusEl = document.getElementById('status')
const logEl = document.getElementById('log')

const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
const host = 'robot.corndog.live'
const wsUrl = `${protocol}//${host}:8080`

let socket
let reconnectTimer

function connect() {
    socket = new WebSocket(wsUrl)

    socket.addEventListener('open', () => {
        statusEl.textContent = 'Connected'
    })

    socket.addEventListener('message', (event) => {
        try {
            const msg = JSON.parse(event.data)
            if (msg.type === 'error') {
                logEl.textContent = `Rejected: ${msg.reason}`
            }
        } catch {}
    })

    socket.addEventListener('close', () => {
        statusEl.textContent = 'Disconnected — reconnecting...'
        clearTimeout(reconnectTimer)
        reconnectTimer = setTimeout(connect, 1500)
    })
}

function sendCommand(command) {
    if (!socket || socket.readyState !== WebSocket.OPEN) {
        logEl.textContent = 'Socket not open'
        return
    }
    socket.send(JSON.stringify({ command }))
    logEl.textContent = `Sent: ${command}`
}

dr = document.getElementById("rollOut")
ds = document.getElementById("shoulderOut")
de = document.getElementById("elbowOut")

document.getElementById("rollLeft").addEventListener("click", () => {
    sendCommand(`r${dr.innerText}\n`)
})
document.getElementById("rollRight").addEventListener("click", () => {
    sendCommand(`r-${dr.innerText}\n`)
})

document.getElementById("shoulderUp").addEventListener("click", () => {
    sendCommand(`s-${ds.innerText}\n`)
})
document.getElementById("shoulderDown").addEventListener("click", () => {
    sendCommand(`s${ds.innerText}\n`)
})

document.getElementById("elbowUp").addEventListener("click", () => {
    sendCommand(`e${de.innerText}\n`)
})
document.getElementById("elbowDown").addEventListener("click", () => {
    sendCommand(`e-${de.innerText}\n`)
})

connect()