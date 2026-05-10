CREATE TABLE participantes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  boleto VARCHAR(20) NOT NULL UNIQUE,
  nombre VARCHAR(80) NOT NULL,
  apellidos VARCHAR(120) NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  correo VARCHAR(120) NOT NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO participantes (boleto, nombre, apellidos, telefono, correo) VALUES
('1001', 'Ana', 'Martinez Lopez', '9611234567', 'ana.martinez@example.com'),
('1002', 'Carlos', 'Hernandez Perez', '9612345678', 'carlos.hernandez@example.com'),
('1003', 'Mariana', 'Gomez Ruiz', '9613456789', 'mariana.gomez@example.com'),
('1004', 'Luis', 'Ramirez Cruz', '9614567890', 'luis.ramirez@example.com'),
('1005', 'Sofia', 'Castillo Diaz', '9615678901', 'sofia.castillo@example.com');
