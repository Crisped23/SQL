let db = null;
let currentMission = 0;

const missions = [
  {
    title: "MISIÓN 1: El nombre que falta",
    narrative:
      "El poeta Aurelio Dávila desapareció la noche del 17 de octubre de 2024.\n" +
      "No hubo testigos. No hubo despedida.\n\n" +
      "Solo quedaron registros en una base de datos antigua.\n" +
      "Encuentra quién era y cuál fue su última actividad registrada.",
    hint: "Consulta la tabla poets.",
    validate: (rows) => rows.some(r => JSON.stringify(r).includes("Aurelio"))
  },
  {
    title: "MISIÓN 2: El archivo que nadie debía abrir",
    narrative:
      "En la Biblioteca Digital, miles de archivos se pierden cada día.\n" +
      "Pero solo uno fue intervenido tras la desaparición del poeta.\n\n" +
      "Encuentra el archivo sospechoso.",
    hint: "Consulta la tabla archives.",
    validate: (rows) => rows.some(r => JSON.stringify(r).includes("Proyecto Noche"))
  },
  {
    title: "MISIÓN 3: Accesos extraños",
    narrative:
      "Un archivo puede ser olvidado...\n" +
      "hasta que alguien intenta eliminarlo.\n\n" +
      "Busca registros sospechosos en los logs.",
    hint: "Consulta access_logs y busca DELETE_ATTEMPT.",
    validate: (rows) => rows.some(r => JSON.stringify(r).includes("DELETE_ATTEMPT"))
  },
  {
    title: "MISIÓN 4: Fragmentos dispersos",
    narrative:
      "El poema no estaba guardado como poema.\n" +
      "Estaba dividido en fragmentos.\n\n" +
      "Encuentra los versos que sobrevivieron.",
    hint: "Consulta fragments.",
    validate: (rows) => rows.length >= 1
  },
  {
    title: "MISIÓN 5: El orden roto",
    narrative:
      "Los fragmentos tenían un orden.\n" +
      "Pero algunos fueron alterados.\n\n" +
      "Encuentra fragmentos sin hidden_order.",
    hint: "Usa WHERE hidden_order IS NULL.",
    validate: (rows) => rows.length >= 1
  },
  {
    title: "MISIÓN 6: La nota del poeta",
    narrative:
      "Aurelio dejó una advertencia.\n" +
      "No era un poema, ni una pista común.\n\n" +
      "Encuentra el mensaje oculto.",
    hint: "Consulta cipher_notes.",
    validate: (rows) => rows.some(r => JSON.stringify(r).includes("El poema no está roto"))
  },
  {
    title: "MISIÓN 7: Reconstrucción lógica",
    narrative:
      "Debes reconstruir el poema.\n\n" +
      "Algunos fragmentos tienen orden.\n" +
      "Otros no.\n\n" +
      "Encuentra una forma de ordenarlos.",
    hint: "Usa ORDER BY con CASE WHEN para asignar orden a los NULL.",
    validate: (rows) => rows.length >= 10
  },
  {
    title: "MISIÓN FINAL: El poema completo",
    narrative:
      "Ya tienes las piezas.\n" +
      "Ahora debes unirlas.\n\n" +
      "Haz que el poema vuelva a existir.",
    hint: "Usa GROUP_CONCAT(fragment_text, ' ').",
    validate: (rows) => rows.some(r => JSON.stringify(r).includes("imposible"))
  },
  {
    title: "MISIÓN SECRETA: La carta",
    narrative:
      "El poema era solo una parte.\n\n" +
      "Aurelio dejó una carta.\n" +
      "Una despedida para quien tuviera la paciencia de reconstruirlo.",
    hint: "Consulta secret_truth.",
    validate: (rows) => rows.some(r => JSON.stringify(r).includes("Aurelio"))
  }
];

function updateMissionUI() {
  const mission = missions[currentMission];
  document.getElementById("mission-title").innerText = mission.title;
  document.getElementById("mission-text").innerText = mission.narrative;
  document.getElementById("mission-hint").innerText = mission.hint;
  document.getElementById("progress-text").innerText =
    `Misión ${currentMission + 1} / ${missions.length}`;
}

function showMessage(text) {
  const resultArea = document.getElementById("result-area");
  resultArea.innerHTML = `<div style="padding:10px; opacity:0.9;">${text}</div>`;
}

function isSelectOnly(query) {
  const cleaned = query.trim().toUpperCase();

  if (!cleaned.startsWith("SELECT")) return false;

  const forbidden = [
    "DROP",
    "DELETE",
    "UPDATE",
    "INSERT",
    "ALTER",
    "CREATE",
    "PRAGMA",
    "ATTACH",
    "DETACH"
  ];

  return !forbidden.some(word => cleaned.includes(word));
}

function renderTable(columns, values) {
  let html = "<table><thead><tr>";
  columns.forEach(col => html += `<th>${col}</th>`);
  html += "</tr></thead><tbody>";

  values.forEach(row => {
    html += "<tr>";
    row.forEach(cell => html += `<td>${cell}</td>`);
    html += "</tr>";
  });

  html += "</tbody></table>";
  return html;
}

function runQuery(query) {
  const resultArea = document.getElementById("result-area");

  if (!query.trim()) {
    showMessage("Escribe una consulta primero.");
    return;
  }

  if (!isSelectOnly(query)) {
    showMessage("Solo se permiten consultas SELECT.");
    return;
  }

  try {
    const results = db.exec(query);

    if (results.length === 0) {
      showMessage("Consulta ejecutada, pero sin resultados.");
      return;
    }

    const columns = results[0].columns;
    const values = results[0].values;

    resultArea.innerHTML = renderTable(columns, values);

    const mission = missions[currentMission];

    if (mission.validate(values)) {
      if (currentMission < missions.length - 1) {
        currentMission++;
        updateMissionUI();
        showMessage("Misión completada. Nueva misión desbloqueada.");
      } else {
        showMessage("Has completado todas las misiones. El caso ha terminado.");
      }
    }

  } catch (err) {
    showMessage("ERROR: " + err.message);
  }
}

function toggleSchema() {
  const panel = document.getElementById("schema-panel");
  panel.classList.toggle("hidden");
}

function loadSchema() {
  const schemaDiv = document.getElementById("schema-content");

  const tables = db.exec(`
    SELECT name FROM sqlite_master
    WHERE type='table'
    AND name NOT LIKE 'sqlite_%'
    ORDER BY name;
  `);

  if (!tables.length) {
    schemaDiv.innerText = "No se encontraron tablas.";
    return;
  }

  let output = "";

  tables[0].values.forEach(t => {
    const tableName = t[0];

    const cols = db.exec(`PRAGMA table_info(${tableName});`);
    output += `<strong>${tableName}</strong><br>`;

    cols[0].values.forEach(c => {
      output += `- ${c[1]} (${c[2]})<br>`;
    });

    output += "<br>";
  });

  schemaDiv.innerHTML = output;
}

function resetGame() {
  currentMission = 0;
  updateMissionUI();
  document.getElementById("sql-input").value = "";
  showMessage("Juego reiniciado. Escribe tu primera consulta.");
}

async function loadDatabase() {
  try {
    const SQL = await initSqlJs({
      locateFile: file => `sqljs/${file}`
    });

    const response = await fetch("poema_misterio.db");

    if (!response.ok) {
      throw new Error("No se pudo cargar poema_misterio.db (HTTP " + response.status + ")");
    }

    const buffer = await response.arrayBuffer();
    db = new SQL.Database(new Uint8Array(buffer));

    updateMissionUI();
    loadSchema();
    showMessage("Base de datos cargada. Escribe tu primera consulta SQL.");

  } catch (err) {
    showMessage("ERROR AL CARGAR LA BASE DE DATOS: " + err.message);
  }
}

document.getElementById("run-btn").addEventListener("click", () => {
  const query = document.getElementById("sql-input").value;
  runQuery(query);
});

document.getElementById("clear-btn").addEventListener("click", () => {
  document.getElementById("sql-input").value = "";
});

document.getElementById("schema-btn").addEventListener("click", () => {
  toggleSchema();
});

document.getElementById("reset-btn").addEventListener("click", () => {
  resetGame();
});

loadDatabase();
