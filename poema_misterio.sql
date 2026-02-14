DROP TABLE IF EXISTS poets;
DROP TABLE IF EXISTS archives;
DROP TABLE IF EXISTS access_logs;
DROP TABLE IF EXISTS fragments;
DROP TABLE IF EXISTS cipher_notes;
DROP TABLE IF EXISTS secret_truth;

-- Tabla de poetas
CREATE TABLE poets (
    id_poet INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    birth_year INTEGER,
    status TEXT,
    last_seen TEXT
);

-- Tabla de archivos
CREATE TABLE archives (
    id_archive INTEGER PRIMARY KEY AUTOINCREMENT,
    archive_name TEXT NOT NULL,
    description TEXT,
    created_at TEXT
);

-- Logs de acceso
CREATE TABLE access_logs (
    id_log INTEGER PRIMARY KEY AUTOINCREMENT,
    id_archive INTEGER,
    action TEXT,
    user_agent TEXT,
    access_time TEXT,
    FOREIGN KEY (id_archive) REFERENCES archives(id_archive)
);

-- Fragmentos del poema
CREATE TABLE fragments (
    id_fragment INTEGER PRIMARY KEY AUTOINCREMENT,
    id_archive INTEGER,
    fragment_code TEXT NOT NULL,
    fragment_text TEXT NOT NULL,
    hidden_order INTEGER,
    FOREIGN KEY (id_archive) REFERENCES archives(id_archive)
);

-- Notas cifradas
CREATE TABLE cipher_notes (
    id_note INTEGER PRIMARY KEY AUTOINCREMENT,
    id_archive INTEGER,
    note_text TEXT NOT NULL,
    hint TEXT,
    FOREIGN KEY (id_archive) REFERENCES archives(id_archive)
);

-- Mensaje secreto final
CREATE TABLE secret_truth (
    id_truth INTEGER PRIMARY KEY AUTOINCREMENT,
    id_archive INTEGER,
    final_message TEXT NOT NULL,
    FOREIGN KEY (id_archive) REFERENCES archives(id_archive)
);

--------------------------------------------------------
-- INSERCIONES (Historia)
--------------------------------------------------------

INSERT INTO poets (name, birth_year, status, last_seen)
VALUES ('Aurelio Dávila', 1978, 'Desaparecido', '2024-10-17');

INSERT INTO archives (archive_name, description, created_at)
VALUES ('Proyecto Noche', 'Archivo intervenido. Contiene fragmentos dispersos de un poema incompleto.', '2024-10-17');

--------------------------------------------------------
-- LOGS (Sospecha de manipulación)
--------------------------------------------------------

INSERT INTO access_logs (id_archive, action, user_agent, access_time) VALUES
(1, 'OPEN', 'Terminal-Access/1.0', '2024-10-17 23:10:02'),
(1, 'OPEN', 'Terminal-Access/1.0', '2024-10-17 23:13:44'),
(1, 'READ', 'LibraryCrawler/2.1', '2024-10-18 00:02:19'),
(1, 'READ', 'LibraryCrawler/2.1', '2024-10-18 00:04:55'),
(1, 'DELETE_ATTEMPT', 'UnknownAgent/0.0', '2024-10-18 00:07:01'),
(1, 'OPEN', 'UnknownAgent/0.0', '2024-10-18 00:07:15'),
(1, 'READ', 'UnknownAgent/0.0', '2024-10-18 00:08:40');

--------------------------------------------------------
-- FRAGMENTOS DEL POEMA (Desordenados)
--------------------------------------------------------

INSERT INTO fragments (id_archive, fragment_code, fragment_text, hidden_order) VALUES
(1, 'SEA-I', 'Tus ojos no miran: despiertan,', 1),
(1, 'SEA-II', 'como si el mundo recordara su nombre.', 2),
(1, 'MOON-I', 'En su brillo cabe la tarde entera,', NULL),
(1, 'WIND-I', 'y un silencio que no pesa.', 4),
(1, 'SHADOW-I', 'Tu sonrisa no promete,', NULL),
(1, 'STORM-I', 'solo deja la luz donde antes no estaba.', 6),
(1, 'STAR-I', 'A veces pienso que el tiempo se detiene', 7),
(1, 'THREAD-I', 'cuando pronuncias sin voz mi presencia.', NULL),
(1, 'FINAL-I', 'No sé si esto es amor o costumbre del aire,', 9),
(1, 'LAMP-I', 'pero en ti todo parece más cierto.', NULL),
(1, 'SECRET-I', 'Y cuando te vas, queda un instante suspendido,', 11),
(1, 'ECHO-I', 'como una puerta abierta hacia lo imposible.', 12);

--------------------------------------------------------
-- NOTA CIFRADA (Pista narrativa)
--------------------------------------------------------

INSERT INTO cipher_notes (id_archive, note_text, hint)
VALUES
(1,
'El poema no está roto.
Está protegido.

No confíes en el orden.
Confía en el sentido.

Lo incompleto también es una forma de verdad.',
'Busca fragmentos con NULL. El orden real se revela con lógica.');

--------------------------------------------------------
-- CARTA FINAL AL JUGADOR
--------------------------------------------------------

INSERT INTO secret_truth (id_archive, final_message)
VALUES (1,
'Si estás leyendo esto, significa que lograste lo que nadie más intentó: buscar con paciencia, no con prisa.

No sé quién eres.
No sé por qué decidiste entrar aquí.

Pero sé algo: encontraste mis palabras cuando ya no estaba.

Si alguien intentó borrar este poema, no fue por odio.
Fue por miedo.

Porque hay cosas que sobreviven más que las personas.

Yo desaparecí una noche, como desaparecen los faros cuando apagan su luz.
Pero no quería que lo último que dejara fuera silencio.

Si llegaste hasta aquí, entonces mi último poema ya no me pertenece.

Te lo dejo a ti.
Como se deja una llave.
Como se deja una puerta entreabierta.

— Aurelio');
