# Software Requirements Specification (SRS)
## AMU Cafeteria Management System

**Institution:** Arba Minch University  
**Course:** Software Engineering Tools and Practices  
**Project:** AMU Cafeteria Management System  
**Document Version:** 1.1  
**Status:** Draft for Team Review  
**Date:** December 28, 2026

---

## Document Control

| Version | Date | Description | Status |
|---|---|---|---|
| 1.0 | Initial | Initial SRS based on the project proposal | Draft |
| 1.1 | December 28, 2026 | Revised requirements based on the team's agreed Version 1 scope | Draft for review |

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification defines the functional and non-functional requirements of the AMU Cafeteria Management System.

It provides a common reference for developers, database designers, testers, project members, and the course instructor. It establishes what the system must do and the conditions under which it must operate.

### 1.2 Project Scope

The AMU Cafeteria Management System is a web-based application designed to manage student meal registration, meal eligibility verification, meal service records, and cafeteria menu information.

The system will allow students to select their cafeteria participation status, view their registration status, and access menu information. Ticket Checkers will verify students using their ID barcodes and record approved meals. Administrators will manage menus, configure semester and meal periods, and review meal service records.

Existing student information will be provided through imported SMiS data. The project does not require a direct connection or live integration with the university's SMiS system.

### 1.3 Project Objectives

The main objectives are to:

1. Digitize cafeteria meal registration and verification.
2. Reduce manual eligibility-checking errors.
3. Prevent students from receiving duplicate meals during the same meal period.
4. Maintain reliable records of approved meal services.
5. Provide students with access to current menu information.
6. Allow administrators to manage cafeteria schedules and menus.
7. Improve the accuracy and accountability of cafeteria operations.

### 1.4 Definitions and Abbreviations

| Term | Definition |
|---|---|
| SRS | Software Requirements Specification |
| SMiS | Student Management Information System |
| RBAC | Role-Based Access Control |
| ID Barcode | Barcode representing a student's identification number |
| Meal Period | A configured serving period, such as breakfast, lunch, or dinner |
| Eligibility | A student's permission to receive a meal |
| Cafe Student | A student registered to receive cafeteria meals |
| Non-Cafe Student | A student registered as not participating in cafeteria meals |
| FR | Functional Requirement |
| NFR | Non-Functional Requirement |

## 2. Overall Description

### 2.1 Product Perspective

The system is a standalone web application consisting of:

- A browser-based user interface.
- A backend application responsible for business logic and authorization.
- A relational database for storing student information, registration choices, menus, settings, and meal records.

The application will use imported student data provided from SMiS. It will not communicate directly with the live SMiS system.

### 2.2 User Classes and Characteristics

The system has exactly three user actors.

| User Actor | Description | Main Responsibilities |
|---|---|---|
| Administrator | Authorized system administrator | Manage menus, configure semester and meal periods, review meal records |
| Ticket Checker | Authorized cafeteria staff member | Scan student barcodes, view student information, verify eligibility, approve meals |
| Student | University student whose information is available in the system | Register as Cafe or Non-Cafe, view registration status, view today's menu |

### 2.3 Operating Environment

The system is intended to operate in the following environment:

- Modern web browsers such as Google Chrome, Firefox, and Microsoft Edge.
- Desktop computers, laptops, tablets, and supported mobile devices.
- A backend application server.
- A relational database management system.
- A working network connection between users and the application.

The exact deployment environment will be documented in the project README.

### 2.4 Design and Implementation Constraints

1. The system shall use a web-based architecture.
2. The application shall use a relational database.
3. The system shall use role-based authorization.
4. Existing student information shall be imported or provided as data.
5. No direct SMiS integration is required.
6. The system shall support barcode-based student identification.
7. Main system functions shall require an available network connection.
8. The implementation shall follow the team's agreed technology stack.

### 2.5 Assumptions and Dependencies

- Each student has a unique university identification number.
- The project team will receive or prepare a valid student dataset.
- Student records will be imported before students use the relevant system functions.
- Administrators and Ticket Checkers will receive authorized accounts.
- Students will have an approved way to access their own system information.
- The cafeteria's semester dates and meal periods will be provided by authorized personnel.
- Barcode information must correspond to a student record available in the database.

## 3. Specific Requirements

### 3.1 External Interface Requirements

#### 3.1.1 User Interface Requirements

The system shall provide interfaces appropriate to the three user actors.

| Interface | Main Contents | Intended User |
|---|---|---|
| Login Page | Username, password, authentication feedback | Administrator, Ticket Checker |
| Administrator Dashboard | Menu management, meal records, system settings | Administrator |
| Ticket Checker Dashboard | Barcode scanning and meal verification | Ticket Checker |
| Student Dashboard | Registration form and registration status | Student |
| Today's Menu Page | Published menu for the current day | Public access |
| Menu Management Page | Weekly menu and temporary changes | Administrator |
| Meal Records Page | Recorded meal service information | Administrator |

The user interface shall provide understandable confirmation messages, validation messages, and error messages.

The Today's Menu page shall be accessible without requiring login.

#### 3.1.2 Hardware Interface Requirements

- The system shall support standard computers and mobile devices.
- The Ticket Checker interface shall support barcode scanning through compatible scanning equipment.
- The application shall display student identification information after a successful barcode lookup.

#### 3.1.3 Software Interface Requirements

- The backend shall communicate with the relational database.
- The frontend shall communicate with the backend through application interfaces.
- Student information shall be supplied through an import or data-provision process.
- No live SMiS API connection is required.

#### 3.1.4 Communication Interface Requirements

- The system shall communicate over standard web protocols.
- HTTPS shall be used in the deployed environment.
- Server responses shall communicate successful operations and relevant errors.

### 3.2 Functional Requirements

Functional requirements describe the services the system must provide.

#### 3.2.1 Authentication and Role-Based Access Control

| ID | Functional Requirement | Priority |
|---|---|---|
| FR-01 | The system shall allow authorized Administrators to log in using valid credentials. | High |
| FR-02 | The system shall allow authorized Ticket Checkers to log in using valid credentials. | High |
| FR-03 | The system shall restrict system functions according to the user's assigned role. | High |
| FR-04 | The system shall reject invalid login credentials and display an appropriate error message. | High |
| FR-05 | The system shall allow authenticated staff users to log out. | High |

#### 3.2.2 Student Data Management

| ID | Functional Requirement | Priority |
|---|---|---|
| FR-06 | The system shall use student information supplied through imported or provided SMiS data. | High |
| FR-07 | The system shall store the imported student identification number and relevant student information. | High |
| FR-08 | The system shall validate imported student records and identify invalid or duplicate student IDs. | High |
| FR-09 | The system shall allow authorized system processes to update student data through an approved import process. | Medium |

**Important:** Student information is sourced from provided SMiS data. The system shall not create a separate university student registration system or require a live SMiS connection.

#### 3.2.3 Student Meal Registration

| ID | Functional Requirement | Priority |
|---|---|---|
| FR-10 | The system shall allow a student to select either Cafe or Non-Cafe registration status. | High |
| FR-11 | The system shall allow meal registration only during the configured semester registration period. | High |
| FR-12 | The system shall prevent registration submissions outside the permitted registration period. | High |
| FR-13 | The system shall save the student's selected registration status. | High |
| FR-14 | The system shall display the student's current registration status on the student dashboard. | High |
| FR-15 | The system shall associate each registration with the relevant semester. | High |

#### 3.2.4 Menu Management

| ID | Functional Requirement | Priority |
|---|---|---|
| FR-16 | The system shall allow the Administrator to create and manage a weekly cafeteria menu. | High |
| FR-17 | The system shall allow the Administrator to update menu information when temporary changes are required. | High |
| FR-18 | The system shall display the published menu for the current day on a public page. | High |
| FR-19 | The system shall allow users to view today's published menu without logging in. | High |
| FR-20 | The system shall display updated menu information after an authorized temporary change is saved and published. | High |

#### 3.2.5 Student Identification and Meal Verification

| ID | Functional Requirement | Priority |
|---|---|---|
| FR-21 | The system shall allow a Ticket Checker to scan a student's ID barcode. | High |
| FR-22 | The system shall identify the student using the barcode information. | High |
| FR-23 | The system shall display the student's available identification information after a successful lookup. | High |
| FR-24 | The system shall check whether the student is registered as Cafe. | High |
| FR-25 | The system shall check whether the student is eligible to receive a meal during the current meal period. | High |
| FR-26 | The system shall display an approval or rejection result with an understandable reason. | High |
| FR-27 | The system shall allow a meal to be recorded only when the eligibility checks succeed. | High |
| FR-28 | The system shall prevent a student from receiving the same meal more than once during the same meal period and date. | High |
| FR-29 | The system shall allow the student's serving eligibility to reset for the next configured meal period. | High |

#### 3.2.6 Meal Service Records

| ID | Functional Requirement | Priority |
|---|---|---|
| FR-30 | The system shall record each approved meal service. | High |
| FR-31 | Each meal record shall include the student identification, date, meal period, service time, and approving Ticket Checker. | High |
| FR-32 | The system shall allow the Administrator to view recorded meal service information. | High |
| FR-33 | The system shall preserve existing meal records for future review. | High |

#### 3.2.7 Semester and Meal Period Configuration

| ID | Functional Requirement | Priority |
|---|---|---|
| FR-34 | The system shall allow the Administrator to configure semester information. | High |
| FR-35 | The system shall allow the Administrator to configure semester registration opening and closing dates. | High |
| FR-36 | The system shall allow the Administrator to configure meal periods and their serving times. | High |
| FR-37 | The system shall use the configured meal periods when determining meal eligibility and preventing duplicate service. | High |

### 3.3 Business Rules

| ID | Business Rule |
|---|---|
| BR-01 | A student must exist in the provided student dataset to be identified by the system. |
| BR-02 | A student must be registered as Cafe to qualify for cafeteria meal service. |
| BR-03 | A student may choose Cafe or Non-Cafe only during the configured registration period. |
| BR-04 | A student may receive at most one approved serving for the same meal period on the same date. |
| BR-05 | A successful meal verification must result in a saved meal record. |
| BR-06 | A rejected meal verification must not create an approved meal record. |
| BR-07 | Meal eligibility shall reset for the next configured meal period. |
| BR-08 | Only an authorized Administrator may manage system menus and semester or meal-period settings. |
| BR-09 | Only an authorized Ticket Checker may perform meal verification and approval. |
| BR-10 | Today's published menu shall be available without authentication. |

### 3.4 Non-Functional Requirements

#### 3.4.1 Security

| ID | Requirement |
|---|---|
| NFR-01 | The system shall enforce server-side authentication and role-based authorization. |
| NFR-02 | Passwords shall be stored using secure salted password hashing. |
| NFR-03 | The system shall validate user input before processing or storing it. |
| NFR-04 | The system shall protect against common web vulnerabilities, including SQL injection, cross-site scripting, and cross-site request forgery. |
| NFR-05 | Students shall only be able to access their own registration information and permitted student functions. |
| NFR-06 | The system shall not expose sensitive student information to unauthorized users. |

#### 3.4.2 Performance

| ID | Requirement |
|---|---|
| NFR-07 | The meal verification process should return a result within two seconds under normal operating conditions. |
| NFR-08 | The system should support at least 20 concurrent users in the project deployment environment. |

These performance targets are provisional and should be validated during implementation and testing.

#### 3.4.3 Reliability and Data Integrity

| ID | Requirement |
|---|---|
| NFR-09 | The system shall maintain accurate student registration and meal service records. |
| NFR-10 | The system shall prevent duplicate meal records even when simultaneous verification requests occur. |
| NFR-11 | A failed meal approval operation shall not leave an incomplete or misleading approved record. |
| NFR-12 | The database shall enforce appropriate primary-key, foreign-key, and uniqueness constraints. |

#### 3.4.4 Usability

| ID | Requirement |
|---|---|
| NFR-13 | The user interface shall be understandable to users with basic computer skills. |
| NFR-14 | Meal verification results shall be clearly visible to Ticket Checkers. |
| NFR-15 | Error messages shall explain the problem in understandable language. |
| NFR-16 | The application shall provide a responsive interface for desktop and mobile devices. |

#### 3.4.5 Maintainability and Portability

| ID | Requirement |
|---|---|
| NFR-17 | The application shall use a modular architecture to support maintenance. |
| NFR-18 | The source code shall follow the team's agreed coding standards. |
| NFR-19 | The project shall include automated tests for important system functions. |
| NFR-20 | The application shall support the agreed deployment environment. |

### 3.5 Logical Database Requirements

The database shall store and maintain information required by the system.

The following entities are preliminary logical requirements. The database team shall determine the final tables, attributes, data types, keys, relationships, and normalization.

| Entity | Purpose | Example Information |
|---|---|---|
| User | Stores authorized system accounts | Username, password hash, role, account status |
| Student | Stores imported student information | Student ID, name, department |
| Semester | Stores semester configuration | Semester name, start date, end date |
| StudentRegistration | Stores student meal participation choice | Student, semester, Cafe/Non-Cafe status |
| MealPeriod | Stores configured meal periods | Period name, start time, end time |
| Menu | Stores weekly menu information | Date, meal period, menu description, publication status |
| MealRecord | Stores approved meal services | Student, date, meal period, service time, checker |

Database requirements:

1. Each student shall have a unique student identification number.
2. Each user account shall have a unique username.
3. Every meal record shall reference an existing student and Ticket Checker.
4. Every meal record shall reference a valid meal period.
5. The database shall prevent duplicate approved meal records for the same student, date, and meal period.
6. Registration records shall be associated with the appropriate semester.
7. The database shall maintain referential integrity through appropriate foreign keys.
8. The final database design shall follow at least Third Normal Form (3NF), as required by the project instructions.

### 3.6 System Use Case Summary

The system has three actors:

| Use Case ID | Use Case | Actor |
|---|---|---|
| UC-01 | Log In | Administrator, Ticket Checker |
| UC-02 | Manage Weekly Menu | Administrator |
| UC-03 | Apply Temporary Menu Changes | Administrator |
| UC-04 | View Meal Records | Administrator |
| UC-05 | Configure Semester and Meal Periods | Administrator |
| UC-06 | Scan Student ID Barcode | Ticket Checker |
| UC-07 | View Student Information | Ticket Checker |
| UC-08 | Verify Eligibility and Approve Meal | Ticket Checker |
| UC-09 | Register as Cafe or Non-Cafe | Student |
| UC-10 | View Registration Status | Student |
| UC-11 | View Today's Menu | Student |

**Note:** Viewing today's menu does not require login. Student authentication and access details for the student dashboard must follow the access method agreed by the team.

### 3.7 Use Case Description: Verify and Record Meal

**Use Case ID:** UC-08  
**Primary Actor:** Ticket Checker

**Preconditions:**
- The Ticket Checker is authenticated.
- A valid meal period is currently open.
- The student information is available in the database.

**Main Flow:**

1. The Ticket Checker scans the student's ID barcode.
2. The system reads the student identification number.
3. The system searches for the corresponding student record.
4. The system displays the available student information.
5. The system checks the student's Cafe registration status.
6. The system checks eligibility for the current meal period.
7. The system checks whether the student has already received that meal.
8. If all checks succeed, the system approves the meal.
9. The system records the meal service with the student, date, meal period, service time, and Ticket Checker.
10. The system displays a successful confirmation.

**Alternative Flows:**

- If the barcode cannot be identified, the system displays a student-not-found message.
- If the student is registered as Non-Cafe, the system rejects the meal.
- If the student is not eligible, the system displays the reason.
- If the student has already received the meal, the system rejects the duplicate request.
- If the meal period is closed, the system rejects the request.

**Postcondition:**

A successful operation creates one approved meal record. A rejected operation does not create an approved meal record.

## 4. Verification and Acceptance Criteria

### 4.1 Verification Methods

Requirements shall be verified using:

- Functional testing.
- Integration testing.
- Database constraint testing.
- Security testing.
- User interface inspection.
- Demonstration of completed system workflows.

### 4.2 Acceptance Criteria

The system shall be considered acceptable for the agreed Version 1 scope when:

1. Administrators and Ticket Checkers can authenticate successfully.
2. Role-based access restrictions operate correctly.
3. Student information can be imported or provided and identified.
4. Students can register as Cafe or Non-Cafe during the permitted registration period.
5. Student registration status is displayed correctly.
6. Today's published menu is accessible without login.
7. Administrators can manage weekly menus and temporary changes.
8. Ticket Checkers can scan student ID barcodes and retrieve student information.
9. The system correctly approves eligible students and rejects ineligible students.
10. Duplicate meal service during the same meal period is prevented.
11. Meal records contain all required information.
12. Administrators can view meal records.
13. Semester and meal-period settings affect system behavior correctly.
14. Important backend functions pass their automated tests.

### 4.3 Initial Test Cases

| Test ID | Test Scenario | Expected Result |
|---|---|---|
| TC-01 | Log in with valid Administrator credentials | Administrator dashboard opens |
| TC-02 | Log in with invalid credentials | Access is rejected |
| TC-03 | Access an Administrator function as a Ticket Checker | Access is denied |
| TC-04 | Import a valid student dataset | Valid student records are stored |
| TC-05 | Import a dataset containing duplicate student IDs | Duplicate records are rejected or reported |
| TC-06 | Register as Cafe during the registration period | Registration is saved |
| TC-07 | Attempt registration outside the permitted period | Registration is rejected |
| TC-08 | View the registration status | Correct status is displayed |
| TC-09 | Open today's menu without logging in | Published menu is displayed |
| TC-10 | Administrator publishes a weekly menu | Published menu becomes available |
| TC-11 | Administrator makes a temporary menu change | Updated menu information is displayed |
| TC-12 | Scan a valid student barcode | Correct student information is displayed |
| TC-13 | Verify an eligible Cafe student who has not received the meal | Meal is approved and recorded |
| TC-14 | Verify a Non-Cafe student | Meal is rejected |
| TC-15 | Verify the same student twice in one meal period | Second request is rejected |
| TC-16 | Verify the student in the next configured meal period | Eligibility is checked again |
| TC-17 | View meal records as Administrator | Recorded meal information is displayed |
| TC-18 | Configure a semester or meal period | The new settings affect the relevant system functions |

## 5. Appendices

### 5.1 Out-of-Scope Features for Version 1

The following features are not included in the currently agreed Version 1 scope:

- Direct live integration with SMiS.
- A separate university-wide student registration system.
- Online payment or banking integration.
- Biometric or RFID identification.
- Food inventory and stock management.
- Student feedback and rating management.
- Stock consumption reporting.
- Additional user actors beyond Administrator, Ticket Checker, and Student.

Any new feature must be discussed and approved by the team before being added to the requirements.

### 5.2 Items Requiring Team Confirmation

The following implementation details still need confirmation:

1. The exact student dataset format and import procedure.
2. The authentication method for student dashboard access.
3. The exact semester registration opening and closing dates.
4. The names and operating times of meal periods.
5. The barcode format and supported scanning equipment.
6. The exact student information fields displayed after scanning.
7. Whether registration choices can be changed during the open registration period.
8. The final database schema and API endpoint definitions.

### 5.3 Requirements Traceability Matrix

| Project Objective | Related Requirements | Use Cases |
|---|---|---|
| Secure system access | FR-01 to FR-05, NFR-01 to NFR-06 | UC-01 |
| Use existing student information | FR-06 to FR-09 | UC-06, UC-07 |
| Manage meal registration | FR-10 to FR-15 | UC-09, UC-10 |
| Manage cafeteria menus | FR-16 to FR-20 | UC-02, UC-03, UC-11 |
| Verify student meal eligibility | FR-21 to FR-29 | UC-06, UC-07, UC-08 |
| Maintain meal service records | FR-30 to FR-33 | UC-04, UC-08 |
| Configure semester and meal periods | FR-34 to FR-37 | UC-05 |

---

**End of Document**

**Document status:** Version 1.1 — Draft for Team Review. Requirements should be confirmed by the project team before being treated as final implementation commitments.
