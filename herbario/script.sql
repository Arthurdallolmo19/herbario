CREATE DATABASE herbario;
USE herbario;

CREATE TABLE usuarios (
	id INTEGER AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255),
    email VARCHAR(255),
    senha VARCHAR(255),
    telefone INTEGER
);