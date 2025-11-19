-- Insertar datos de prueba actualizados
USE clinical_management_system;

-- Insertar usuarios (admin y médicos)
INSERT INTO users (cedula, nombres, apellidos, email, password_hash, tipo, especialidad) VALUES
('1234567890', 'Admin', 'Sistema', 'admin@sistema.com', '$2b$10$hash_admin', 'admin', NULL),
('2234567890', 'María Elena', 'Fernández López', 'maria.fernandez@clinica.com', '$2b$10$hash_doctor', 'doctor', 'Medicina General'),
('3334567890', 'Carmen Rosa', 'Vásquez Castro', 'carmen.vasquez@clinica.com', '$2b$10$hash_doctor', 'doctor', 'Odontología');

-- Insertar usuarios pacientes
INSERT INTO users (cedula, nombres, apellidos, genero, fecha_nacimiento, email, password_hash, tipo) VALUES
('3234567890', 'Juan Carlos', 'Pérez González', 'Masculino', '1988-07-20', 'juan.perez@email.com', '$2b$10$hash_patient', 'patient'),
('0987654321', 'Carlos Alberto', 'Rodríguez López', 'Masculino', '1990-12-10', 'carlos@email.com', '$2b$10$hash_patient', 'patient'),
('1122334455', 'Ana Sofía', 'Martínez López', 'Femenino', '1995-05-25', 'ana@email.com', '$2b$10$hash_patient', 'patient'),
('4444567890', 'Pedro Luis', 'Morales Castro', 'Masculino', '1989-03-15', 'pedro@email.com', '$2b$10$hash_patient', 'patient'),
('5555567890', 'Carmen Rosa', 'Vega Herrera', 'Femenino', '1996-08-10', 'carmen.vega@email.com', '$2b$10$hash_patient', 'patient');

-- Insertar información de pacientes
INSERT INTO patients (user_id, tipo_paciente, edad) VALUES
((SELECT id FROM users WHERE cedula = '3234567890'), 'general', 36),
((SELECT id FROM users WHERE cedula = '0987654321'), 'ocupacional', 34),
((SELECT id FROM users WHERE cedula = '1122334455'), 'general', 29),
((SELECT id FROM users WHERE cedula = '4444567890'), 'general', 35),
((SELECT id FROM users WHERE cedula = '5555567890'), 'ocupacional', 28);

-- Insertar formularios MSP
INSERT INTO msp_forms (nombre, codigo, especialidad, tipo) VALUES
-- Medicina General - Generales
('Historia Clínica General', 'MSP-008', 'Medicina General', 'general'),
-- Medicina General - Ocupacionales
('Formulario de Evaluación Periódica', 'MSP-08', 'Medicina General', 'ocupacional'),
('Formulario de Evaluación de Reintegro', 'MSP-079', 'Medicina General', 'ocupacional'),
('Formulario de Evaluación de Retiro', 'MSP-080', 'Medicina General', 'ocupacional'),
('Certificado de Salud en el trabajo', 'MSP-081', 'Medicina General', 'ocupacional'),
-- Odontología
('Historia Clínica Odontológica', 'MSP-014', 'Odontología', 'odontologia'),
-- Recetas (común)
('Receta Médica', 'MSP-RECETA', 'General', 'receta');

-- Insertar alertas médicas de prueba
INSERT INTO medical_alerts (patient_id, tipo, descripcion) VALUES
((SELECT id FROM patients WHERE user_id = (SELECT id FROM users WHERE cedula = '3234567890')), 'Alergia', 'Alergia a Penicilina'),
((SELECT id FROM patients WHERE user_id = (SELECT id FROM users WHERE cedula = '3234567890')), 'Enfermedad Crónica', 'Hipertensión Arterial'),
((SELECT id FROM patients WHERE user_id = (SELECT id FROM users WHERE cedula = '0987654321')), 'Alergia', 'Alergia a Ibuprofeno'),
((SELECT id FROM patients WHERE user_id = (SELECT id FROM users WHERE cedula = '4444567890')), 'Alergia', 'Gingivitis');
