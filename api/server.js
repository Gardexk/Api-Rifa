const http = require("http");
const fs = require("fs/promises");
const path = require("path");

const PORT = Number(process.env.PORT) || 9090;
const DB_PATH = path.join(__dirname, "data", "participantes.json");

const jsonHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8"
};

async function readParticipants() {
  const data = await fs.readFile(DB_PATH, "utf8");
  return JSON.parse(data);
}

async function writeParticipants(participants) {
  await fs.writeFile(DB_PATH, JSON.stringify(participants, null, 2) + "\n");
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, jsonHeaders);
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        req.destroy();
        reject(new Error("El cuerpo de la peticion es demasiado grande."));
      }
    });

    req.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("El cuerpo debe ser un JSON valido."));
      }
    });
  });
}

function validateParticipant(data, participants, currentId = null) {
  const boleto = String(data.boleto || "").trim();
  const nombre = String(data.nombre || "").trim();
  const apellidos = String(data.apellidos || "").trim();
  const telefono = String(data.telefono || "").trim();
  const correo = String(data.correo || "").trim();

  if (!boleto || !nombre || !apellidos || !telefono || !correo) {
    return { error: "Todos los campos son obligatorios." };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    return { error: "El correo no tiene un formato valido." };
  }

  const boletoExists = participants.some(
    (participant) => participant.boleto === boleto && participant.id !== currentId
  );

  if (boletoExists) {
    return { error: "Ya existe un participante con ese boleto." };
  }

  return {
    value: {
      boleto,
      nombre,
      apellidos,
      telefono,
      correo
    }
  };
}

function getIdFromPath(pathname, prefix) {
  const rawId = pathname.slice(prefix.length);
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

async function handleRequest(req, res) {
  const { pathname } = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "OPTIONS") {
    res.writeHead(204, jsonHeaders);
    res.end();
    return;
  }

  if (req.method === "GET" && pathname === "/") {
    sendJson(res, 200, {
      nombre: "API Sistema de Rifa",
      endpoints: [
        "GET /participantes",
        "POST /guardar",
        "PUT /actualizar/:id",
        "DELETE /eliminar/:id",
        "GET /ganador"
      ]
    });
    return;
  }

  if (req.method === "GET" && pathname === "/participantes") {
    const participants = await readParticipants();
    sendJson(res, 200, participants);
    return;
  }

  if (req.method === "GET" && pathname === "/ganador") {
    const participants = await readParticipants();

    if (participants.length === 0) {
      sendJson(res, 404, { error: "No hay participantes registrados." });
      return;
    }

    const winner = participants[Math.floor(Math.random() * participants.length)];
    sendJson(res, 200, winner);
    return;
  }

  if (req.method === "POST" && pathname === "/guardar") {
    const participants = await readParticipants();
    const body = await readBody(req);
    const result = validateParticipant(body, participants);

    if (result.error) {
      sendJson(res, 400, { error: result.error });
      return;
    }

    const nextId = participants.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const participant = { id: nextId, ...result.value };
    participants.push(participant);
    await writeParticipants(participants);

    sendJson(res, 201, participant);
    return;
  }

  if (req.method === "PUT" && pathname.startsWith("/actualizar/")) {
    const id = getIdFromPath(pathname, "/actualizar/");
    const participants = await readParticipants();
    const index = participants.findIndex((participant) => participant.id === id);

    if (!id || index === -1) {
      sendJson(res, 404, { error: "Participante no encontrado." });
      return;
    }

    const body = await readBody(req);
    const result = validateParticipant(body, participants, id);

    if (result.error) {
      sendJson(res, 400, { error: result.error });
      return;
    }

    participants[index] = { id, ...result.value };
    await writeParticipants(participants);
    sendJson(res, 200, participants[index]);
    return;
  }

  if (req.method === "DELETE" && pathname.startsWith("/eliminar/")) {
    const id = getIdFromPath(pathname, "/eliminar/");
    const participants = await readParticipants();
    const participant = participants.find((item) => item.id === id);

    if (!id || !participant) {
      sendJson(res, 404, { error: "Participante no encontrado." });
      return;
    }

    await writeParticipants(participants.filter((item) => item.id !== id));
    sendJson(res, 200, participant);
    return;
  }

  sendJson(res, 404, { error: "Endpoint no encontrado." });
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((error) => {
    sendJson(res, 500, { error: error.message || "Error interno del servidor." });
  });
});

server.listen(PORT, () => {
  console.log(`API de rifa disponible en http://localhost:${PORT}`);
});
