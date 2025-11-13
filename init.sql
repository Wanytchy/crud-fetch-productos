-- Crear base de datos y tabla para el laboratorio CRUD Fetch JSON
CREATE DATABASE IF NOT EXISTS productosdb;
USE productosdb;

CREATE TABLE IF NOT EXISTS productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo   VARCHAR(20) NOT NULL,
  producto VARCHAR(100) NOT NULL,
  precio   DECIMAL(10,2) NOT NULL,
  cantidad INT NOT NULL
);
