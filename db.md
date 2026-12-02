# Lab 11: Hospital Triage Database Design

Team members: *(your full name and teammates' full names)*

## Database Schema

![Database Schema](schema.png)

## 1. Entities Description

| Entity | Description |
|---|---|
| **USERS** | Parent entity for everyone who can sign in to the app. Holds the shared attributes (name, access code). |
| **STAFF** | Child of USERS. Triage staff/administrators with extra login credentials and a job role. |
| **PATIENTS** | Child of USERS. Patient-specific personal and identifying info. |
| **DOCTORS** | Doctors who can be assigned to rooms and visits. |
| **PRIORITIES** | Triage urgency levels with the approximate wait time for each. |
| **ROOMS** | Treatment rooms, the doctor assigned to each, and whether the room is occupied. |
| **VISITS** | One emergency-room visit by a patient: arrival, reason, priority, room, doctor, triage staff member, and status. |

## 2. Attributes Specification

### USERS (parent)
| Attribute | Data Type | Constraints | Description |
|---|---|---|---|
| user_id | INT | PRIMARY KEY, AUTO_INCREMENT | Unique ID of the user |
| name | VARCHAR(255) | NOT NULL | Full name (applies to both staff and patients) |
| access_code | CHAR(3) | NOT NULL | 3-letter code used with the name to sign in |
| user_type | VARCHAR(20) | NOT NULL | 'PATIENT' or 'STAFF' (discriminator) |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | When the account was created |

Composite UNIQUE constraint on (name, access_code).

### STAFF (child of USERS)
| Attribute | Data Type | Constraints | Description |
|---|---|---|---|
| user_id | INT | PRIMARY KEY, FOREIGN KEY -> USERS(user_id) | Same ID as the parent user (shared primary key) |
| staff_role | VARCHAR(100) | NOT NULL | e.g., Triage Nurse, Administrator |
| password_hash | VARCHAR(255) | NOT NULL | Hashed admin password |
| is_admin | BOOLEAN | NOT NULL, DEFAULT FALSE | Can view the full patient list |

### PATIENTS (child of USERS)
| Attribute | Data Type | Constraints | Description |
|---|---|---|---|
| user_id | INT | PRIMARY KEY, FOREIGN KEY -> USERS(user_id) | Same ID as the parent user (shared primary key) |
| card_number | VARCHAR(255) | NOT NULL | Health card number |
| gender | VARCHAR(50) | | Patient gender |
| date_of_birth | DATE | | Date of birth |

`name` is no longer stored here; it is inherited from USERS.

### DOCTORS
| Attribute | Data Type | Constraints | Description |
|---|---|---|---|
| doctor_id | INT | PRIMARY KEY, AUTO_INCREMENT | Unique ID of the doctor |
| name | VARCHAR(255) | NOT NULL | Doctor full name |
| specialty | VARCHAR(255) | | Medical specialty |
| on_duty | BOOLEAN | NOT NULL, DEFAULT TRUE | Currently working |

### PRIORITIES
| Attribute | Data Type | Constraints | Description |
|---|---|---|---|
| priority_id | INT | PRIMARY KEY, AUTO_INCREMENT | Unique ID of the priority level |
| description | VARCHAR(255) | NOT NULL | Name/explanation of the level |
| approximate_time | INT | NOT NULL | Approximate wait time in minutes |

### ROOMS
| Attribute | Data Type | Constraints | Description |
|---|---|---|---|
| room_id | INT | PRIMARY KEY, AUTO_INCREMENT | Unique ID of the room |
| doctor_id | INT | FOREIGN KEY -> DOCTORS(doctor_id) | Doctor assigned to the room |
| status | BOOLEAN | NOT NULL, DEFAULT FALSE | TRUE = occupied, FALSE = available |

### VISITS
| Attribute | Data Type | Constraints | Description |
|---|---|---|---|
| visit_id | INT | PRIMARY KEY, AUTO_INCREMENT | Unique ID of the visit |
| patient_id | INT | NOT NULL, FOREIGN KEY -> PATIENTS(user_id) | Patient making the visit |
| priority_id | INT | FOREIGN KEY -> PRIORITIES(priority_id) | Assigned triage priority |
| room_id | INT | FOREIGN KEY -> ROOMS(room_id) | Assigned room |
| doctor_id | INT | FOREIGN KEY -> DOCTORS(doctor_id) | Treating doctor |
| triaged_by | INT | FOREIGN KEY -> STAFF(user_id) | Staff member who triaged the patient |
| medical_issue | VARCHAR(255) | | Reason for visit |
| arrival_time | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | When the patient arrived |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'WAITING' | WAITING, IN_TREATMENT, or TREATED |
| discharge_time | TIMESTAMP | NULL | When the visit ended |

## 3. Relationships

- **USERS to STAFF (1:0..1, inheritance):** STAFF is a child of USERS. `STAFF.user_id` is both PK and FK to `USERS.user_id`.
- **USERS to PATIENTS (1:0..1, inheritance):** PATIENTS is a child of USERS. `PATIENTS.user_id` is both PK and FK to `USERS.user_id`.
- **PATIENTS to VISITS (1:N):** one patient can have many visits; each visit belongs to one patient.
- **PRIORITIES to VISITS (1:N):** one priority level applies to many visits.
- **ROOMS to VISITS (1:N):** one room serves many visits over time.
- **DOCTORS to VISITS (1:N):** one doctor treats many visits.
- **DOCTORS to ROOMS (1:N):** one doctor can be assigned to many rooms; each room has at most one doctor.
- **STAFF to VISITS (1:N):** one staff member triages many visits.
