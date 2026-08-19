
DROP TABLE IF EXISTS comentarios CASCADE;
DROP TABLE IF EXISTS curtidas CASCADE;
DROP TABLE IF EXISTS atividades CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;


CREATE TABLE usuarios (
    id INT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    foto_url VARCHAR(255)
);

CREATE TABLE atividades (
    id INT PRIMARY KEY,
    usuario_id INT NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    distancia_metros INT NOT NULL,
    duracao_minutos INT NOT NULL,
    co2_kg DECIMAL(5,2) NOT NULL,
    data_iso TIMESTAMP NOT NULL,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE TABLE curtidas (
    id INT PRIMARY KEY,
    atividade_id INT NOT NULL,
    usuario_id INT NOT NULL,
    FOREIGN KEY (atividade_id) REFERENCES atividades(id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE TABLE comentarios (
    id INT PRIMARY KEY,
    atividade_id INT NOT NULL,
    usuario_id INT NOT NULL,
    texto TEXT NOT NULL,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (atividade_id) REFERENCES atividades(id),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);


INSERT INTO usuarios (id, nome, email, senha, foto_url) VALUES
(1, 'Usuario_01', 'usuario01@ecomove.com', '123456', 'https://api.dicebear.com/9.x/adventurer/svg?seed=usuario01'),
(2, 'Usuario_02', 'usuario02@ecomove.com', '123456', 'https://api.dicebear.com/9.x/adventurer/svg?seed=usuario02'),
(3, 'Usuario_03', 'usuario03@ecomove.com', '123456', 'https://api.dicebear.com/9.x/adventurer/svg?seed=usuario03');

INSERT INTO atividades (id, usuario_id, tipo, distancia_metros, duracao_minutos, co2_kg, data_iso) VALUES
(1, 1, 'bicicleta', 10000, 50, 0.35, '2024-08-12 18:30:00'),
(2, 2, 'transporte_publico', 10000, 50, 0.35, '2024-08-15 20:40:00'),
(3, 1, 'caminhada', 5000, 50, 0.35, '2024-07-09 05:30:00'),
(4, 2, 'bicicleta', 3000, 60, 0.35, '2024-07-07 17:20:00'),
(5, 3, 'caminhada', 2000, 30, 0.22, '2024-10-05 09:15:00');

INSERT INTO curtidas (id, atividade_id, usuario_id) VALUES
(1, 5, 1);

INSERT INTO comentarios (id, atividade_id, usuario_id, texto) VALUES
(1, 5, 1, 'Ótimo percurso!');


SELECT * FROM atividades;

SELECT * FROM curtidas;

SELECT * FROM comentarios;

SELECT * FROM usuarios;