# codeApp Backend

Welcome to the backend of **codeApp**, a robust competitive programming and code execution platform (similar to LeetCode) built with **Node.js**, **Express**, **MongoDB**, and **Redis**.

The server integrates with **Piston** for sandbox code execution and uses **Google Gemini AI** to provide Socratic coding guidance.

---

## 🚀 Features

- **User Authentication**: Secure register, login, logout, and token checks using **JWT** and HTTP-only cookies.
- **Role-based Access Control**: Distinct capabilities for **Users** and **Admins** (e.g., only Admins can create/edit problems).
- **Code Execution Sandbox**: Runs and submits code in isolated environments using **Piston**, supporting multiple languages.
- **AI Coding Mentor**: Socratic doubt-solver powered by **Gemini AI** to guide users through hints and algorithm concepts without giving away solutions.
- **Rate Limiting**: Custom rate limiters for running and submitting code to prevent API abuse.
- **Robust Database Schema**: Fully configured schemas for users, problems, and submissions, including compound indexing for performance.

---

## 🛠️ Tech Stack & Dependencies

- **Runtime Environment**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (via Mongoose)
- **Caching & Rate Limiting**: Redis
- **Security**: JSON Web Tokens (JWT), Cookie Parser, CORS
- **Execution Sandbox**: Piston API (sequential execution with delay control to avoid rate limits)
- **AI Engine**: `@google/genai` (utilizing `gemini-3-flash-preview`)

---

## 📂 Project Architecture

```
codeApp/
├── src/
│   ├── RateLimiter/       # Custom rate-limiting middleware (e.g., for submissions)
│   ├── config/            # DB connections (MongoDB, Redis client)
│   ├── controllers/       # Main business logic (auth, problem CRUD, submissions, AI doubt-solving)
│   ├── middleware/        # Authentication & authorization checks (admin / user)
│   ├── models/            # Mongoose Schemas (User, Problem, Submission)
│   ├── routes/            # Express router bindings
│   ├── utils/             # Helper functions (compilation language mapping, delay timers)
│   └── index.js           # Server entry point & connection establishment
├── .env                   # Environment configurations (ignored in Git)
└── .gitignore             # Git ignore patterns
```

---

## 💾 Database Schema Design

### 1. User Model (`src/models/user.js`)
- `firstName`: String (3-15 chars, required)
- `lastName`: String (3-15 chars)
- `emailId`: String (unique, validated email format, indexed)
- `age`: Number (between 12 and 80, must be an integer)
- `role`: String (enum: `['user', 'admin']`, default: `'user'`)
- `password`: String (required)
- `problemSolved`: Array of Problem ObjectIds (references `'problem'`)
- `timestamps`: Enabled (`createdAt`, `updatedAt`)

### 2. Problem Model (`src/models/problem.js`)
- `title`: String (required)
- `description`: String (required)
- `difficulty`: String (enum: `['Easy', 'Medium', 'Hard']`)
- `tags`: Array of Strings (validated enum of common DSA categories like Arrays, DP, trees, etc.)
- `visibleTestCases`: Array of objects containing:
  - `input`: String (required)
  - `output`: String (required)
  - `explanation`: String (required)
- `hiddenTestCases`: Array of objects containing:
  - `input`: String (required)
  - `output`: String (required)
- `startCode`: Array of language templates (`language` and `initialCode`)
- `referenceSolution`: Array of reference solutions (`language` and `initialCode`)
- `problemCreater`: ObjectId referencing `'user'` (admin)
- `timestamps`: Enabled (`createdAt`, `updatedAt`)

### 3. Submission Model (`src/models/submission.js`)
- `userId`: ObjectId referencing `'user'` (required)
- `problemId`: ObjectId referencing `'problem'` (required)
- `code`: String (required)
- `language`: String (enum: `['python', 'cpp', 'c', 'java', 'javascript', 'go', 'rust']`)
- `status`: String (enum: `['Pending', 'Accepted', 'Wrong Answer', 'Error']`)
- `runtime`: Number (execution time in milliseconds)
- `memory`: Number (estimated memory usage in KB)
- `errorMessage`: String (compilation/runtime stderr)
- `testCasesTotal`: Number (total test cases ran)
- `testCasesPassed`: Number (number of passing cases)
- `timestamps`: Enabled (`createdAt`, `updatedAt`)
- *Index*: Compound index on `{ userId: 1, problemId: 1 }` for faster submission lookups.

---

## 📡 API Endpoints Reference

### 🔐 Authentication (`/user`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/user/register` | Public | Register a new user account |
| `POST` | `/user/login` | Public | Log in a user (sets JWT cookie) |
| `POST` | `/user/logout` | User | Log out the user (clears JWT cookie) |
| `POST` | `/user/admin/register` | Admin | Register a user as an administrator |
| `DELETE` | `/user/deleteProfile` | User | Permanently delete user profile |
| `GET` | `/user/check` | User | Validate current token and fetch basic user information |

### 📝 Problem Management (`/problem`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/problem/create` | Admin | Create a new coding problem with test cases |
| `GET` | `/problem/getAllProblem` | User | Retrieve all problems |
| `GET` | `/problem/problemById/:id`| User | Retrieve details of a specific problem by ID |
| `GET` | `/problem/problemSloved` | User | Get stats of all problems solved by current user |
| `PUT` | `/problem/update/:id` | Admin | Modify an existing problem by ID |
| `DELETE` | `/problem/delete/:id` | Admin | Remove a problem by ID |
| `GET` | `/problem/submittedProblems/:problemId` | User | Fetch the submission history for a specific problem |

### ⚙️ Code Running & Submissions (`/submission`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/submission/run/:problemId` | User | Run code against visible test cases only (w/ rate limiter) |
| `POST` | `/submission/submit/:problemId` | User | Submit code for evaluation against all test cases (w/ rate limiter) |

### 🤖 AI Mentor Assistant (`/chat`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/chat/ai` | User | Connect with the Socratic coding mentor for hints on a problem |

---

## ⚙️ Compilation & Execution Sandbox (Piston)

Submissions are evaluated using the Piston API. 
1. **Language Map**: Supported inputs map to compiler IDs (`cpp`, `java`, `javascript`, `python`, `c`, `go`, `rust`).
2. **Whitespace Normalization**: To prevent issues with line endings or formatting, the sandbox compares outputs by stripping all whitespaces before matching `actualOutput === expectedOutput`.
3. **Sequential Execution**: Tests are run sequentially with a `250ms` delay between cases to safeguard against rate-limiting from the Piston server.

## 🐳 Piston Setup (Docker)

Docker download link: https://github.com/krish02git/codeApp-Piston.git

Here are the essential commands you'll need during development to run Piston via Docker:

### Daily Development Commands

#### 1. Start Piston (if it's not running)
```powershell
# Navigate to piston directory
cd C:\Users\user\piston

# Start Piston
docker-compose up -d api

# Verify it's running
docker ps
```

#### 2. Stop Piston (when you're done or to save resources)
```powershell
cd C:\Users\user\piston
docker-compose stop
```

#### 3. Restart Piston (if something goes wrong)
```powershell
cd C:\Users\user\piston
docker-compose restart api
```

#### 4. Check Piston Logs (for debugging)
```powershell
docker logs piston_api

# Or follow logs in real-time
docker logs -f piston_api
```

#### 5. Check Available Runtimes
```powershell
Invoke-WebRequest -Uri http://localhost:2000/api/v2/runtimes | Select-Object -ExpandProperty Content
```

#### 6. Install New Languages (if needed later)
```powershell
cd C:\Users\user\piston

# Example: Install Rust
node cli/index.js ppman install rust

# Example: Install Java
node cli/index.js ppman install java

# List all available packages
node cli/index.js ppman list
```

#### 7. Test Code Execution Manually
```powershell
# Test C++
$body = @{
    language = "cpp"
    version = "*"
    files = @(@{
        name = "main.cpp"
        content = "#include <iostream>`nint main() { std::cout << `"Test`"; return 0; }"
    })
} | ConvertTo-Json -Depth 10
(Invoke-WebRequest -Uri "http://localhost:2000/api/v2/execute" -Method POST -Body $body -ContentType "application/json").Content

# Test Python
$body = @{
    language = "python"
    version = "*"
    files = @(@{
        content = "print('Test')"
    })
} | ConvertTo-Json -Depth 10
(Invoke-WebRequest -Uri "http://localhost:2000/api/v2/execute" -Method POST -Body $body -ContentType "application/json").Content

# Test JavaScript
$body = @{
    language = "javascript"
    version = "*"
    files = @(@{
        content = "console.log('Test')"
    })
} | ConvertTo-Json -Depth 10
(Invoke-WebRequest -Uri "http://localhost:2000/api/v2/execute" -Method POST -Body $body -ContentType "application/json").Content
```

### Backend `.env` Configuration
Your `.env` file should have the Piston execution endpoint set:
```env
PISTON=http://localhost:2000/api/v2/execute
```

---

## ⚡ Setup & Development

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run in Development Mode**:
   ```bash
   npx nodemon src/index.js
   ```


