# 🧠 Second Brain (Backend)

Backend API for the Second Brain application — a full-stack system that allows users to store, organize, and share knowledge using links, tags, and content types.

---

## 🚀 Features

* 🔐 JWT-based Authentication
* 📦 Create, Read, Delete content
* 🏷️ Tag system (auto-create & reuse tags)
* 🔗 Share entire content using unique hash link
* 📊 Fetch user-specific content
* 🌐 Public sharing endpoint

---

## 🛠️ Tech Stack

* Node.js
* Express.js
* MongoDB (Mongoose)
* JWT Authentication
* CORS

---

## 🧠 System Design Highlights

* **User-based content isolation**
* **Tag normalization using ObjectId references**
* **Shareable links using unique hash**
* **Middleware-based authentication**

---

## ⚙️ API Endpoints

### Auth

* `POST /api/v1/signup`
* `POST /api/v1/signin`

### Content

* `POST /api/v1/content`
* `GET /api/v1/content`
* `DELETE /api/v1/content`

### Tags

* `GET /api/v1/tags`

### Share Brain

* `POST /api/v1/brain/share`
* `GET /api/v1/brain/:shareLink`

---

## ⚙️ Setup Instructions

### 1️⃣ Clone repository

```bash
git clone https://github.com/Samarth-2409X/BrainlyBackend.git
cd BrainlyBackend
```

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Configure environment

Create `.env` file:

```env
MONGO_URL=your_mongodb_connection_string
JWT_PASSWORD=your_secret_key
```

### 4️⃣ Run server

```bash
node index.js
```

---

## 🔗 Frontend Repository

👉 This backend is used by:
[Second Brain Frontend](https://github.com/Samarth-2409X/BrainlyFrontend)

---

## 🚀 Future Improvements

* 🔒 Password hashing (bcrypt)
* 📊 Pagination for content
* 🔍 Search & filtering
* 🌍 Deployment (Render / Railway)

---

## 👨‍💻 Author

**Samarth**
GitHub: [Samarth-2409X](https://github.com/Samarth-2409X)
