dr = document.getElementById("rollOut")
ds = document.getElementById("shoulderOut")
de = document.getElementById("elbowOut")

connect = document.getElementById("connectPort")
connectActive = document.getElementById("connectPortActive")

connect.addEventListener("click", handleConnect)
connectActive.addEventListener("click", handleDisconnect)

home = document.getElementById("home")
homeActive = document.getElementById("homeActive")

port = null
writer = null
reader = null
connected = false

async function handleConnect() {
    try {
        port = await navigator.serial.requestPort()
        await port.open({
            baudRate: 115200,
            bufferSize: 8192,
            flowControl: "none"
        });

        await new Promise((r) => setTimeout(r, 200));

        writer = port.writable.getWriter()

        connected = true
        readSerial()

        writer.write(new TextEncoder().encode("connected\n"))

        connect.classList.add("hidden")
        home.classList.add("hidden")
        connectActive.classList.remove("hidden")
        homeActive.classList.remove("hidden")
    } catch (err) {
        console.error('Serial error: ', err)
    }
}

async function readSerial() {
    const decoder = new TextDecoder("utf-8", {fatal: false})
    let lineBuffer = ""
    reader = port.readable.getReader()

    try {
        while (connected) {
            const { value, done } = await reader.read()
            if (done) break
            if (!value) continue

            lineBuffer += decoder.decode(value, {stream: true})

            const lines = lineBuffer.split("\n")
            lineBuffer = lines.pop()

            for (const line of lines) {
                const trimmed = line.trim()
                if (!trimmed) continue

                const jsonStart = trimmed.indexOf("{")
                if (jsonStart == -1) continue

                try {
                    const data = JSON.parse(trimmed.slice(jsonStart))
                    console.log("Parsed JSON", data)
                } catch (parseErr) {
                    console.warn("Skipped invalid JSON line: ", trimmed)
                }
            }
        }
    } catch (error) {
        console.error("Read error: ", error)
    } finally {
        if (reader) {
            reader.releaseLock()
            reader = null
        }
    }
}

async function handleDisconnect() {
    connected = false

    if (reader) {
        await reader.cancel()
        reader = null
    }

    if (writer) {
        writer.releaseLock()
        writer = null
    }

    if (port) {
        await port.close()
        port = null
    }

    connect.classList.remove("hidden")
    home.classList.remove("hidden")
    connectActive.classList.add("hidden")
    homeActive.classList.add("hidden")
}

homeActive.addEventListener("click", () => {
    if (!connected || !writer) return
    writer.write(new TextEncoder().encode("home\n"))
})

document.getElementById("rollLeft").addEventListener("click", () => {
    if (!connected || !writer) return
    writer.write(new TextEncoder().encode(`r${dr.innerText}\n`))
})
document.getElementById("rollRight").addEventListener("click", () => {
    if (!connected || !writer) return
    writer.write(new TextEncoder().encode(`r-${dr.innerText}\n`))
})

document.getElementById("shoulderUp").addEventListener("click", () => {
    if (!connected || !writer) return
    writer.write(new TextEncoder().encode(`s-${ds.innerText}\n`))
})
document.getElementById("shoulderDown").addEventListener("click", () => {
    if (!connected || !writer) return
    writer.write(new TextEncoder().encode(`s${ds.innerText}\n`))
})

document.getElementById("elbowUp").addEventListener("click", () => {
    if (!connected || !writer) return
    writer.write(new TextEncoder().encode(`e${de.innerText}\n`))
})
document.getElementById("elbowDown").addEventListener("click", () => {
    if (!connected || !writer) return
    writer.write(new TextEncoder().encode(`e-${de.innerText}\n`))
})