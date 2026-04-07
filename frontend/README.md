# Address Book + Employee Payroll App

## Project Structure

```
AddressBookApp-dev/     ← Spring Boot Backend (Address Book API)
frontend/               ← HTML/CSS/JS Frontend
  index.html              → Page 1: Address Book - Person Details (connects to backend)
  add-person.html         → Page 2: Person Address Form (modal on index.html)
  employee-dashboard.html → Page 3: Employee Payroll Dashboard
  add-employee.html       → Page 4: Add/Edit Employee Form
  css/
    style.css             → Address Book styles
    payroll.css           → Employee Payroll styles
  js/
    app.js                → Address Book logic (fetches from Spring Boot API)
    payroll.js            → Employee Payroll logic (uses localStorage)
```

---

## How to Run

### Step 1 — Start the Backend (Address Book API)

Prerequisites: **Java 17+** and **Maven**

```bash
cd AddressBookApp-dev
./mvnw spring-boot:run
```

The backend runs at: **http://localhost:8080**

API Endpoints:
- `GET    /contacts`       → List all contacts
- `POST   /contacts`       → Create a contact
- `GET    /contacts/{id}`  → Get contact by ID
- `PUT    /contacts/{id}`  → Update a contact
- `DELETE /contacts/{id}`  → Delete a contact

H2 Database Console: http://localhost:8080/h2-console  
(JDBC URL: `jdbc:h2:mem:testdb`, Username: `sa`, Password: *(empty)*)

---

### Step 2 — Open the Frontend

**Option A — Direct (simple):**  
Open `frontend/index.html` directly in your browser.

> ⚠️ Make sure the Spring Boot backend is running first, or the Address Book page will show a connection error.

**Option B — Local server (recommended for no CORS issues):**  
```bash
cd frontend
npx serve .
# or
python3 -m http.server 3000
```
Then open http://localhost:3000

---

## Pages

| Page | File | Description |
|------|------|-------------|
| 1 | `index.html` | Address Book — lists all contacts, with delete & edit |
| 2 | (modal in index.html) | Person Address Form — add/edit a contact |
| 3 | `employee-dashboard.html` | Employee Payroll Dashboard — lists employees |
| 4 | `add-employee.html` | Add/Edit Employee Form |

---

## Notes

- The **Address Book** (pages 1–2) connects to the Spring Boot REST API at `http://localhost:8080/contacts`.
- The **Employee Payroll** (pages 3–4) uses **browser localStorage** for persistence (no backend required).
- CORS is configured in `CorsConfig.java` to allow all origins during development.
