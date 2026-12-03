-- phpMyAdmin SQL Dump
-- version 6.0.0-dev+20260814.7ff5dd5b7e
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 03, 2026 at 10:37 AM
-- Server version: 8.4.3
-- PHP Version: 8.3.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `escola_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `acessos`
--
CREATE TABLE `acessos` (
  `id_acesso` int NOT NULL,
  `id_pessoa` int NOT NULL,
  `data_acesso` date NOT NULL,
  `hora_acesso` time NOT NULL,
  `tipo_acesso` enum('entrada','saida') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `acessos`
--

INSERT INTO `acessos` (`id_acesso`, `id_pessoa`, `data_acesso`, `hora_acesso`, `tipo_acesso`) VALUES
(1, 1, '2026-11-26', '07:20:00', 'entrada'),
(2, 1, '2026-11-26', '11:35:00', 'saida'),
(3, 2, '2026-11-26', '12:50:00', 'entrada'),
(4, 3, '2026-11-26', '07:00:00', 'entrada'),
(5, 4, '2026-11-26', '09:30:00', 'entrada'),
(6, 4, '2026-11-26', '10:15:00', 'saida');

-- --------------------------------------------------------

--
-- Table structure for table `alunos`
--
CREATE TABLE `alunos` (
  `id_aluno` int NOT NULL,
  `id_pessoa` int NOT NULL,
  `numero_matricula` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `alunos`
--

INSERT INTO `alunos` (`id_aluno`, `id_pessoa`, `numero_matricula`) VALUES
(1, 1, '2026001'),
(2, 2, '2026002');

-- --------------------------------------------------------

--
-- Table structure for table `funcionarios`
--
CREATE TABLE `funcionarios` (
  `id_funcionario` int NOT NULL,
  `id_pessoa` int NOT NULL,
  `nif` varchar(30) NOT NULL,
  `cargo` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `funcionarios`
--

INSERT INTO `funcionarios` (`id_funcionario`, `id_pessoa`, `nif`, `cargo`) VALUES
(1, 3, 'NIF1001', 'Coordenador');

-- --------------------------------------------------------

--
-- Table structure for table `matriculas`
--
CREATE TABLE `matriculas` (
  `id_matricula` int NOT NULL,
  `id_aluno` int NOT NULL,
  `id_turma` int NOT NULL,
  `data_matricula` date NOT NULL,
  `situacao` enum('ativa','concluida','cancelada') DEFAULT 'ativa'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `matriculas`
--

INSERT INTO `matriculas` (`id_matricula`, `id_aluno`, `id_turma`, `data_matricula`, `situacao`) VALUES
(1, 1, 1, '2026-02-02', 'ativa'),
(2, 2, 2, '2026-02-02', 'ativa');

-- --------------------------------------------------------

--
-- Table structure for table `pessoas`
--
CREATE TABLE `pessoas` (
  `id_pessoa` int NOT NULL,
  `nome` varchar(150) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `telefone` varchar(20) DEFAULT NULL,
  `cpf` char(11) NOT NULL,
  `data_nascimento` date DEFAULT NULL,
  `endereco` varchar(255) DEFAULT NULL,
  `tipo_pessoa` enum('aluno','funcionario','visitante') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `pessoas`
--

INSERT INTO `pessoas` (`id_pessoa`, `nome`, `email`, `telefone`, `cpf`, `data_nascimento`, `endereco`, `tipo_pessoa`) VALUES
(1, 'Ana Clara Silva', 'ana@gmail.com', '11988887777', '12345678901', '2005-03-15', 'Rua das Flores, 120', 'aluno'),
(2, 'Pedro Henrique', 'pedro@gmail.com', '11977776666', '23456789012', '2004-07-20', 'Rua Central, 250', 'aluno'),
(3, 'Marcos Oliveira', 'marcos@gmail.com', '11966665555', '34567890123', '1985-10-10', 'Av. Brasil, 500', 'funcionario'),
(4, 'Julia Santos', 'julia@gmail.com', '11955554444', '45678901234', '1998-12-05', 'Rua Azul, 80', 'visitante');

-- --------------------------------------------------------

--
-- Table structure for table `turmas`
--
CREATE TABLE `turmas` (
  `id_turma` int NOT NULL,
  `nome_curso` varchar(150) NOT NULL,
  `horario_inicio` time NOT NULL,
  `horario_fim` time NOT NULL,
  `data_inicio_semestre` date NOT NULL,
  `data_fim_semestre` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `turmas`
--

INSERT INTO `turmas` (`id_turma`, `nome_curso`, `horario_inicio`, `horario_fim`, `data_inicio_semestre`, `data_fim_semestre`) VALUES
(1, 'Desenvolvimento de Sistemas', '07:30:00', '11:30:00', '2026-02-02', '2026-12-15'),
(2, 'Informática', '13:00:00', '17:00:00', '2026-02-02', '2026-12-15');

-- --------------------------------------------------------

--
-- Table structure for table `visitantes`
--
CREATE TABLE `visitantes` (
  `id_visitante` int NOT NULL,
  `id_pessoa` int NOT NULL,
  `motivo_visita` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `visitantes`
--

INSERT INTO `visitantes` (`id_visitante`, `id_pessoa`, `motivo_visita`) VALUES
(1, 4, 'Reunião com a coordenação');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `acessos`
--
ALTER TABLE `acessos`
  ADD PRIMARY KEY (`id_acesso`),
  ADD KEY `idx_acessos_data` (`data_acesso`),
  ADD KEY `idx_acessos_pessoa` (`id_pessoa`);

--
-- Indexes for table `alunos`
--
ALTER TABLE `alunos`
  ADD PRIMARY KEY (`id_aluno`),
  ADD UNIQUE KEY `id_pessoa` (`id_pessoa`),
  ADD UNIQUE KEY `numero_matricula` (`numero_matricula`);

--
-- Indexes for table `funcionarios`
--
ALTER TABLE `funcionarios`
  ADD PRIMARY KEY (`id_funcionario`),
  ADD UNIQUE KEY `id_pessoa` (`id_pessoa`),
  ADD UNIQUE KEY `nif` (`nif`);

--
-- Indexes for table `matriculas`
--
ALTER TABLE `matriculas`
  ADD PRIMARY KEY (`id_matricula`),
  ADD UNIQUE KEY `id_aluno` (`id_aluno`,`id_turma`),
  ADD KEY `idx_matriculas_turma` (`id_turma`);

--
-- Indexes for table `pessoas`
--
ALTER TABLE `pessoas`
  ADD PRIMARY KEY (`id_pessoa`),
  ADD UNIQUE KEY `cpf` (`cpf`),
  ADD KEY `idx_pessoas_nome` (`nome`);

--
-- Indexes for table `turmas`
--
ALTER TABLE `turmas`
  ADD PRIMARY KEY (`id_turma`);

--
-- Indexes for table `visitantes`
--
ALTER TABLE `visitantes`
  ADD PRIMARY KEY (`id_visitante`),
  ADD UNIQUE KEY `id_pessoa` (`id_pessoa`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `acessos`
--
ALTER TABLE `acessos`
  MODIFY `id_acesso` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `alunos`
--
ALTER TABLE `alunos`
  MODIFY `id_aluno` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `funcionarios`
--
ALTER TABLE `funcionarios`
  MODIFY `id_funcionario` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `matriculas`
--
ALTER TABLE `matriculas`
  MODIFY `id_matricula` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `pessoas`
--
ALTER TABLE `pessoas`
  MODIFY `id_pessoa` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `turmas`
--
ALTER TABLE `turmas`
  MODIFY `id_turma` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `visitantes`
--
ALTER TABLE `visitantes`
  MODIFY `id_visitante` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `acessos`
--
ALTER TABLE `acessos`
  ADD CONSTRAINT `acessos_ibfk_1` FOREIGN KEY (`id_pessoa`) REFERENCES `pessoas` (`id_pessoa`);

--
-- Constraints for table `alunos`
--
ALTER TABLE `alunos`
  ADD CONSTRAINT `alunos_ibfk_1` FOREIGN KEY (`id_pessoa`) REFERENCES `pessoas` (`id_pessoa`) ON DELETE CASCADE;

--
-- Constraints for table `funcionarios`
--
ALTER TABLE `funcionarios`
  ADD CONSTRAINT `funcionarios_ibfk_1` FOREIGN KEY (`id_pessoa`) REFERENCES `pessoas` (`id_pessoa`) ON DELETE CASCADE;

--
-- Constraints for table `matriculas`
--
ALTER TABLE `matriculas`
  ADD CONSTRAINT `matriculas_ibfk_1` FOREIGN KEY (`id_aluno`) REFERENCES `alunos` (`id_aluno`),
  ADD CONSTRAINT `matriculas_ibfk_2` FOREIGN KEY (`id_turma`) REFERENCES `turmas` (`id_turma`);

--
-- Constraints for table `visitantes`
--
ALTER TABLE `visitantes`
  ADD CONSTRAINT `visitantes_ibfk_1` FOREIGN KEY (`id_pessoa`) REFERENCES `pessoas` (`id_pessoa`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
