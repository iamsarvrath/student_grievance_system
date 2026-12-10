USE student_grievance_db;

INSERT INTO users (first_name, last_name, email, password_hash, role, phone)
VALUES
  ('Aarav', 'Kulkarni', 'student.dev@vit.edu', '$2b$12$weU0DhmXc6/J/nEZnR1coeoNHnBM69S8VjY.aCYnHc/4dxfaLeU6e', 'STUDENT', '9000000001'),
  ('Meera', 'Joshi', 'officer.dev@vit.edu', '$2b$12$Gb2xrp3Wnj9d6IpzBl7BmuXmNSzo3YWY5D3RBZnSVBMMVjAqp6OqG', 'OFFICER', '9000000002')
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = VALUES(role), updated_at = CURRENT_TIMESTAMP;

INSERT INTO departments (name, description)
VALUES
  ('Academic', 'Academic administration and student academic concerns'),
  ('Examination', 'Examinations, results and assessment concerns'),
  ('Hostel', 'Hostel accommodation and maintenance concerns'),
  ('Library', 'Library services and resources'),
  ('Finance', 'Fees, payments and financial assistance'),
  ('Infrastructure', 'Campus facilities and infrastructure'),
  ('IT', 'Information technology and network services'),
  ('Transportation', 'Institute transport and commuting services'),
  ('Student Affairs', 'Student welfare and campus support')
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

INSERT INTO users (first_name, last_name, email, password_hash, role, phone)
VALUES
  ('Isha', 'Patil', 'student2.dev@vit.edu', '$2b$12$weU0DhmXc6/J/nEZnR1coeoNHnBM69S8VjY.aCYnHc/4dxfaLeU6e', 'STUDENT', '9000000011'),
  ('Rohan', 'Shinde', 'student3.dev@vit.edu', '$2b$12$weU0DhmXc6/J/nEZnR1coeoNHnBM69S8VjY.aCYnHc/4dxfaLeU6e', 'STUDENT', '9000000012'),
  ('Neha', 'Jadhav', 'student4.dev@vit.edu', '$2b$12$weU0DhmXc6/J/nEZnR1coeoNHnBM69S8VjY.aCYnHc/4dxfaLeU6e', 'STUDENT', '9000000013'),
  ('Kabir', 'More', 'student5.dev@vit.edu', '$2b$12$weU0DhmXc6/J/nEZnR1coeoNHnBM69S8VjY.aCYnHc/4dxfaLeU6e', 'STUDENT', '9000000014'),
  ('Ananya', 'Desai', 'officer2.dev@vit.edu', '$2b$12$Gb2xrp3Wnj9d6IpzBl7BmuXmNSzo3YWY5D3RBZnSVBMMVjAqp6OqG', 'OFFICER', '9000000021'),
  ('Aditya', 'Joshi', 'officer3.dev@vit.edu', '$2b$12$Gb2xrp3Wnj9d6IpzBl7BmuXmNSzo3YWY5D3RBZnSVBMMVjAqp6OqG', 'OFFICER', '9000000022')
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), updated_at = CURRENT_TIMESTAMP;

INSERT INTO students (user_id, student_id, course, branch, year, division, batch)
SELECT id, 'VIT-STU-0002', 'B.Tech', 'Information Technology', 2, 'B', '2025' FROM users WHERE email = 'student2.dev@vit.edu'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;
INSERT INTO students (user_id, student_id, course, branch, year, division, batch)
SELECT id, 'VIT-STU-0003', 'B.Tech', 'Electronics Engineering', 4, 'A', '2023' FROM users WHERE email = 'student3.dev@vit.edu'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;
INSERT INTO students (user_id, student_id, course, branch, year, division, batch)
SELECT id, 'VIT-STU-0004', 'B.Tech', 'Mechanical Engineering', 1, 'C', '2026' FROM users WHERE email = 'student4.dev@vit.edu'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;
INSERT INTO students (user_id, student_id, course, branch, year, division, batch)
SELECT id, 'VIT-STU-0005', 'B.Tech', 'Civil Engineering', 3, 'A', '2024' FROM users WHERE email = 'student5.dev@vit.edu'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

INSERT INTO officers (user_id, employee_id, department_id, designation)
SELECT u.id, 'VIT-OFF-0002', d.id, 'Academic Review Officer' FROM users u JOIN departments d ON d.name = 'Academic' WHERE u.email = 'officer2.dev@vit.edu'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;
INSERT INTO officers (user_id, employee_id, department_id, designation)
SELECT u.id, 'VIT-OFF-0003', d.id, 'Examination Officer' FROM users u JOIN departments d ON d.name = 'Examination' WHERE u.email = 'officer3.dev@vit.edu'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

INSERT INTO categories (name, description, department_id)
SELECT category.name, category.description, d.id
FROM (
  SELECT 'Exam Result Issue' AS name, 'Concerns about examination results or marks.' AS description, 'Examination' AS department_name
  UNION ALL SELECT 'Attendance Issue', 'Attendance records and related corrections.', 'Academic'
  UNION ALL SELECT 'Hostel Maintenance', 'Repairs and maintenance in hostel facilities.', 'Hostel'
  UNION ALL SELECT 'Room Allocation', 'Hostel room allocation and accommodation concerns.', 'Hostel'
  UNION ALL SELECT 'Library Issue', 'Library access, resources or service concerns.', 'Library'
  UNION ALL SELECT 'Fee Issue', 'Fee payment, receipts and account concerns.', 'Finance'
  UNION ALL SELECT 'Scholarship Issue', 'Scholarship application or disbursement concerns.', 'Finance'
  UNION ALL SELECT 'Wi-Fi Problem', 'Campus network and Wi-Fi connectivity concerns.', 'IT'
  UNION ALL SELECT 'Infrastructure Issue', 'Campus building, classroom or facility concerns.', 'Infrastructure'
  UNION ALL SELECT 'Transportation Issue', 'Institute bus and transport service concerns.', 'Transportation'
  UNION ALL SELECT 'Faculty Related Issue', 'Concerns related to teaching or faculty interaction.', 'Student Affairs'
) category
JOIN departments d ON d.name = category.department_name COLLATE utf8mb4_0900_ai_ci
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

INSERT INTO students (user_id, student_id, course, branch, year, division, batch)
SELECT id, 'VIT-STU-0001', 'B.Tech', 'Computer Engineering', 3, 'A', '2024'
FROM users WHERE email = 'student.dev@vit.edu'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

INSERT INTO officers (user_id, employee_id, department_id, designation)
SELECT u.id, 'VIT-OFF-0001', d.id, 'Student Support Officer'
FROM users u CROSS JOIN departments d
WHERE u.email = 'officer.dev@vit.edu' AND d.name = 'Student Affairs'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

INSERT INTO grievances (grievance_number, student_id, category_id, department_id, assigned_officer_id, title, description, priority, status, submitted_at, assigned_at, resolved_at, closed_at, resolution_remark, due_at)
SELECT 'GRV-2026-000101', s.id, c.id, d.id, NULL, 'Attendance record correction', 'Attendance for two lectures is missing from the student record and needs review.', 'MEDIUM', 'SUBMITTED', CURRENT_TIMESTAMP, NULL, NULL, NULL, NULL, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 5 DAY)
FROM students s JOIN categories c ON c.name = 'Attendance Issue' JOIN departments d ON d.name = 'Academic' WHERE s.student_id = 'VIT-STU-0002'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;
INSERT INTO grievances (grievance_number, student_id, category_id, department_id, assigned_officer_id, title, description, priority, status, submitted_at, assigned_at, resolved_at, closed_at, resolution_remark, due_at)
SELECT 'GRV-2026-000102', s.id, c.id, d.id, NULL, 'Examination result clarification', 'The published result does not reflect the marks shown on the assessed answer sheet.', 'HIGH', 'UNDER_REVIEW', CURRENT_TIMESTAMP, NULL, NULL, NULL, NULL, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 3 DAY)
FROM students s JOIN categories c ON c.name = 'Exam Result Issue' JOIN departments d ON d.name = 'Examination' WHERE s.student_id = 'VIT-STU-0003'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;
INSERT INTO grievances (grievance_number, student_id, category_id, department_id, assigned_officer_id, title, description, priority, status, submitted_at, assigned_at, resolved_at, closed_at, resolution_remark, due_at)
SELECT 'GRV-2026-000103', s.id, c.id, d.id, o.id, 'Hostel maintenance request', 'The washroom plumbing on the second floor has been leaking for several days.', 'URGENT', 'ASSIGNED', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL, NULL, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 1 DAY)
FROM students s JOIN categories c ON c.name = 'Hostel Maintenance' JOIN departments d ON d.name = 'Hostel' JOIN officers o ON o.employee_id = 'VIT-OFF-0001' WHERE s.student_id = 'VIT-STU-0004'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;
INSERT INTO grievances (grievance_number, student_id, category_id, department_id, assigned_officer_id, title, description, priority, status, submitted_at, assigned_at, resolved_at, closed_at, resolution_remark, due_at)
SELECT 'GRV-2026-000104', s.id, c.id, d.id, o.id, 'Campus Wi-Fi interruption', 'The network connection in the project lab disconnects repeatedly during working hours.', 'HIGH', 'IN_PROGRESS', DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 2 DAY), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 1 DAY), NULL, NULL, NULL, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 1 DAY)
FROM students s JOIN categories c ON c.name = 'Wi-Fi Problem' JOIN departments d ON d.name = 'IT' JOIN officers o ON o.employee_id = 'VIT-OFF-0001' WHERE s.student_id = 'VIT-STU-0005'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;
INSERT INTO grievances (grievance_number, student_id, category_id, department_id, assigned_officer_id, title, description, priority, status, submitted_at, assigned_at, resolved_at, closed_at, resolution_remark, due_at)
SELECT 'GRV-2026-000105', s.id, c.id, d.id, o.id, 'Library access issue', 'Library access was unavailable for the student account despite an active enrollment.', 'LOW', 'RESOLVED', DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 5 DAY), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 4 DAY), CURRENT_TIMESTAMP, NULL, 'The account access was synchronized with the current enrollment record.', DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 3 DAY)
FROM students s JOIN categories c ON c.name = 'Library Issue' JOIN departments d ON d.name = 'Library' JOIN officers o ON o.employee_id = 'VIT-OFF-0001' WHERE s.student_id = 'VIT-STU-0002'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;
INSERT INTO grievances (grievance_number, student_id, category_id, department_id, assigned_officer_id, title, description, priority, status, submitted_at, assigned_at, resolved_at, closed_at, resolution_remark, due_at)
SELECT 'GRV-2026-000106', s.id, c.id, d.id, o.id, 'Fee receipt correction', 'The semester fee receipt has an incorrect transaction reference and needs correction.', 'MEDIUM', 'CLOSED', DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 12 DAY), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 11 DAY), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 5 DAY), CURRENT_TIMESTAMP, 'The corrected fee receipt was issued to the student account.', DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 7 DAY)
FROM students s JOIN categories c ON c.name = 'Fee Issue' JOIN departments d ON d.name = 'Finance' JOIN officers o ON o.employee_id = 'VIT-OFF-0001' WHERE s.student_id = 'VIT-STU-0003'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;
INSERT INTO grievances (grievance_number, student_id, category_id, department_id, assigned_officer_id, title, description, priority, status, submitted_at, assigned_at, resolved_at, closed_at, resolution_remark, due_at)
SELECT 'GRV-2026-000107', s.id, c.id, d.id, o.id, 'Room allocation follow-up', 'The assigned hostel room remains unsuitable after the first resolution and needs another review.', 'HIGH', 'REOPENED', DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 10 DAY), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 9 DAY), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 4 DAY), NULL, 'Initial room allocation review was completed before the student requested reopening.', DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 7 DAY)
FROM students s JOIN categories c ON c.name = 'Room Allocation' JOIN departments d ON d.name = 'Hostel' JOIN officers o ON o.employee_id = 'VIT-OFF-0001' WHERE s.student_id = 'VIT-STU-0004'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

INSERT INTO grievances (grievance_number, student_id, category_id, department_id, assigned_officer_id, title, description, priority, status, submitted_at, assigned_at, resolved_at, closed_at, resolution_remark, due_at)
SELECT 'GRV-2026-000108', s.id, c.id, d.id, NULL, 'Scholarship application status', 'The scholarship application status has not changed after the required documents were submitted.', 'MEDIUM', 'SUBMITTED', CURRENT_TIMESTAMP, NULL, NULL, NULL, NULL, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 5 DAY)
FROM students s JOIN categories c ON c.name = 'Scholarship Issue' JOIN departments d ON d.name = 'Finance' WHERE s.student_id = 'VIT-STU-0005'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;
INSERT INTO grievances (grievance_number, student_id, category_id, department_id, assigned_officer_id, title, description, priority, status, submitted_at, assigned_at, resolved_at, closed_at, resolution_remark, due_at)
SELECT 'GRV-2026-000109', s.id, c.id, d.id, NULL, 'Classroom projector repair', 'The projector in the assigned classroom is not displaying presentations reliably.', 'LOW', 'UNDER_REVIEW', CURRENT_TIMESTAMP, NULL, NULL, NULL, NULL, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 7 DAY)
FROM students s JOIN categories c ON c.name = 'Infrastructure Issue' JOIN departments d ON d.name = 'Infrastructure' WHERE s.student_id = 'VIT-STU-0001'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;
INSERT INTO grievances (grievance_number, student_id, category_id, department_id, assigned_officer_id, title, description, priority, status, submitted_at, assigned_at, resolved_at, closed_at, resolution_remark, due_at)
SELECT 'GRV-2026-000110', s.id, c.id, d.id, o.id, 'Faculty meeting request', 'A follow-up meeting is requested to discuss the response to the submitted academic concern.', 'MEDIUM', 'ASSIGNED', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, NULL, NULL, NULL, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 5 DAY)
FROM students s JOIN categories c ON c.name = 'Faculty Related Issue' JOIN departments d ON d.id = c.department_id JOIN officers o ON o.employee_id = 'VIT-OFF-0001' WHERE s.student_id = 'VIT-STU-0001'
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;
