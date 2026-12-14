-- Hospital Triage Database (CST3106 Lab 11)
-- Target: MySQL 8.0.16+ (CHECK constraints are enforced from this version)

DROP DATABASE IF EXISTS hospital_triage;
CREATE DATABASE hospital_triage CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hospital_triage;

-- Parent table for everyone who can sign in
CREATE TABLE USERS (
  user_id     INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  identifier VARCHAR(255) NOT NULL,
  user_type   VARCHAR(20)  NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_users_name_code UNIQUE (name, identifier),
  CONSTRAINT chk_users_type CHECK (user_type IN ('PATIENT', 'STAFF'))
);

-- Child of USERS
CREATE TABLE STAFF (
  user_id       INT PRIMARY KEY,
  staff_role    VARCHAR(100) NOT NULL,
  pass VARCHAR(255) NOT NULL,
  is_admin      BOOLEAN      NOT NULL DEFAULT FALSE,
  CONSTRAINT fk_staff_user FOREIGN KEY (user_id)
    REFERENCES USERS(user_id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- Child of USERS
CREATE TABLE PATIENTS (
  user_id       INT PRIMARY KEY,
  card_number   VARCHAR(255) NOT NULL,
  gender        VARCHAR(50),
  date_of_birth DATE,
  CONSTRAINT fk_patients_user FOREIGN KEY (user_id)
    REFERENCES USERS(user_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE DOCTORS (
  doctor_id INT AUTO_INCREMENT PRIMARY KEY,
  name      VARCHAR(255) NOT NULL,
  specialty VARCHAR(255),
  on_duty   BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE PRIORITIES (
  priority_id      INT AUTO_INCREMENT PRIMARY KEY,
  description      VARCHAR(255) NOT NULL,
  approximate_time INT          NOT NULL COMMENT 'Approximate wait in minutes',
  CONSTRAINT chk_priorities_time CHECK (approximate_time >= 0)
);

-- No link to DOCTORS (relationship removed)
CREATE TABLE ROOMS (
  room_id INT AUTO_INCREMENT PRIMARY KEY,
  status  BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'TRUE = occupied, FALSE = available'
);

CREATE TABLE VISITS (
  visit_id       INT AUTO_INCREMENT PRIMARY KEY,
  patient_id     INT          NOT NULL,
  priority_id    INT,
  room_id        INT,
  doctor_id      INT,
  triaged_by     INT,
  medical_issue  VARCHAR(255),
  arrival_time   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status         VARCHAR(20)  NOT NULL DEFAULT 'WAITING',
  discharge_time TIMESTAMP    NULL DEFAULT NULL,
  CONSTRAINT chk_visits_status CHECK (status IN ('WAITING', 'IN_TREATMENT', 'TREATED')),
  CONSTRAINT fk_visits_patient  FOREIGN KEY (patient_id)  REFERENCES PATIENTS(user_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_visits_priority FOREIGN KEY (priority_id) REFERENCES PRIORITIES(priority_id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_visits_room     FOREIGN KEY (room_id)     REFERENCES ROOMS(room_id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_visits_doctor   FOREIGN KEY (doctor_id)   REFERENCES DOCTORS(doctor_id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_visits_staff    FOREIGN KEY (triaged_by)  REFERENCES STAFF(user_id)
    ON DELETE SET NULL ON UPDATE CASCADE
);

-- Starter data
INSERT INTO PRIORITIES (description, approximate_time) VALUES
  ('Critical - immediate',  0),
  ('Emergent',             15),
  ('Urgent',               30),
  ('Less urgent',          60),
  ('Non-urgent',          120);

INSERT INTO ROOMS (status) VALUES (FALSE), (FALSE), (FALSE), (FALSE);

INSERT INTO DOCTORS (name, specialty) VALUES
  ('Dr. Alice Moreau', 'Emergency Medicine'),
  ('Dr. Ben Carter',   'Trauma Surgery');

INSERT INTO USERS (name, identifier, user_type) VALUES
  ('John Doe','john.doe@gmail.com','PATIENT'), ('Jane Smith','jsmith@yahoo.com','PATIENT'), ('Bob Brown','bbr@icloud.com','PATIENT'),
  ('Nina Staff','Nina@hospital.ca','STAFF');
INSERT INTO STAFF (user_id, staff_role, pass, is_admin) VALUES (4,'Triage Nurse','placeholder',TRUE);
INSERT INTO PATIENTS (user_id, card_number, gender, date_of_birth) VALUES
  (1,'CN001','Male','1980-01-01'), (2,'CN002','Female','1990-02-02'), (3,'CN003','Male','1975-03-03');
INSERT INTO VISITS (patient_id, priority_id, room_id, doctor_id, triaged_by, medical_issue, arrival_time) VALUES
  (1,2,1,1,4,'Headache','2026-12-08 08:00:00'),
  (2,3,2,1,4,'Cough','2026-12-08 09:00:00'),
  (3,4,3,2,4,'Fever','2026-12-08 10:00:00');
  
  select * from priorities;
  
  select * from patients p join users u on p.user_id = u.user_id join visits v on p.user_id = v.patient_id;
