const express = require("express");
const cors = require("cors");
const { nanoid } = require("nanoid");
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const app = express();
const port = 3000;

app.use(express.json());

app.use(cors({
  origin: ["http://localhost:3001", "http://localhost:5173"],
  methods: ["GET", "POST", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type"]
}));


// Swagger / OpenAPI конфигурация
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Users & Products API",
      version: "1.0.0",
      description: "REST API для управления пользователями и товарами"
    },
    servers: [{ url: "http://localhost:3000" }]
  },
  apis: ["./server.js"]
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Установка заголовков безопасности
app.use((req, res, next) => {
  res.setHeader("Content-Security-Policy", "default-src 'self'; connect-src 'self' http://localhost:* ws://localhost:*");
  next();
});

// Обработчик для .well-known
app.get("/.well-known/appspecific/com.chrome.devtools.json", (req, res) => {
  res.json({});
});

// Логирование
app.use((req, res, next) => {
  res.on("finish", () => {
    console.log(`[${new Date().toISOString()}] [${req.method}] ${res.statusCode} ${req.path}`);
    if (["POST","PATCH"].includes(req.method)) {
      console.log("Body:", req.body);
    }
  });
  next();
});


// JSDoc-схемы

/**
 * @openapi
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - name
 *         - email
 *       properties:
 *         id:
 *           type: string
 *           description: Уникальный идентификатор пользователя (генерируется автоматически)
 *           example: "abc123"
 *         name:
 *           type: string
 *           description: Полное имя пользователя
 *           example: "Иван Иванов"
 *         email:
 *           type: string
 *           format: email
 *           description: E-mail пользователя (уникальный)
 *           example: "ivan@example.com"
 *         age:
 *           type: integer
 *           minimum: 0
 *           description: Возраст пользователя
 *           example: 25
 *         role:
 *           type: string
 *           enum: [user, admin]
 *           description: Роль пользователя в системе
 *           example: "user"
 *     UserInput:
 *       type: object
 *       required:
 *         - name
 *         - email
 *       properties:
 *         name:
 *           type: string
 *           example: "Иван Иванов"
 *         email:
 *           type: string
 *           format: email
 *           example: "ivan@example.com"
 *         age:
 *           type: integer
 *           minimum: 0
 *           example: 25
 *         role:
 *           type: string
 *           enum: [user, admin]
 *           example: "user"
 *     UserPatch:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           example: "Пётр Петров"
 *         email:
 *           type: string
 *           format: email
 *           example: "petr@example.com"
 *         age:
 *           type: integer
 *           minimum: 0
 *           example: 30
 *         role:
 *           type: string
 *           enum: [user, admin]
 *           example: "admin"
 *     Error:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           example: "User not found"
 */


// Users — данные в памяти

let users = [
  { id: nanoid(6), name: "Иван Иванов",   email: "ivan@example.com",   age: 25, role: "user"  },
  { id: nanoid(6), name: "Мария Смирнова", email: "maria@example.com", age: 30, role: "admin" },
  { id: nanoid(6), name: "Алексей Козлов", email: "alex@example.com",  age: 22, role: "user"  }
];

function findUserOr404(id, res) {
  const user = users.find(u => u.id === id);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return null;
  }
  return user;
}


// Users CRUD


/**
 * @openapi
 * /api/users:
 *   get:
 *     summary: Получить список всех пользователей
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Массив пользователей
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 */
app.get("/api/users", (req, res) => {
  res.json(users);
});

/**
 * @openapi
 * /api/users:
 *   post:
 *     summary: Создать нового пользователя
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserInput'
 *     responses:
 *       201:
 *         description: Пользователь успешно создан
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       400:
 *         description: Некорректные данные (отсутствует name или email)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
app.post("/api/users", (req, res) => {
  const { name, email, age, role } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: "Invalid data: name and email are required" });
  }

  const newUser = {
    id: nanoid(6),
    name: name.trim(),
    email: email.trim(),
    age: age !== undefined ? Number(age) : undefined,
    role: role || "user"
  };

  users.push(newUser);
  res.status(201).json(newUser);
});

/**
 * @openapi
 * /api/users/{id}:
 *   get:
 *     summary: Получить пользователя по ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Идентификатор пользователя
 *     responses:
 *       200:
 *         description: Данные пользователя
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         description: Пользователь не найден
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
app.get("/api/users/:id", (req, res) => {
  const user = findUserOr404(req.params.id, res);
  if (!user) return;
  res.json(user);
});

/**
 * @openapi
 * /api/users/{id}:
 *   patch:
 *     summary: Частично обновить данные пользователя
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Идентификатор пользователя
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserPatch'
 *     responses:
 *       200:
 *         description: Обновлённые данные пользователя
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         description: Пользователь не найден
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
app.patch("/api/users/:id", (req, res) => {
  const user = findUserOr404(req.params.id, res);
  if (!user) return;
  Object.assign(user, req.body);
  res.json(user);
});

/**
 * @openapi
 * /api/users/{id}:
 *   delete:
 *     summary: Удалить пользователя по ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Идентификатор пользователя
 *     responses:
 *       204:
 *         description: Пользователь успешно удалён
 *       404:
 *         description: Пользователь не найден
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
app.delete("/api/users/:id", (req, res) => {
  const exists = users.some(u => u.id === req.params.id);
  if (!exists) return res.status(404).json({ error: "User not found" });
  users = users.filter(u => u.id !== req.params.id);
  res.status(204).send();
});


// 10+ товаров
let products = [
  { id: nanoid(6), name: "iPhone 15", category: "Смартфоны", description: "128GB", price: 999, stock: 5, rating: 4.8, image: "" },
  { id: nanoid(6), name: "Samsung S24", category: "Смартфоны", description: "256GB", price: 899, stock: 7, rating: 4.7, image: "" },
  { id: nanoid(6), name: "MacBook Air M3", category: "Ноутбуки", description: "13 inch", price: 1299, stock: 3, rating: 4.9, image: ""},
  { id: nanoid(6), name: "Lenovo Legion 5", category: "Ноутбуки", description: "RTX", price: 1499, stock: 4, rating: 4.6, image: "" },
  { id: nanoid(6), name: "iPad Pro", category: "Планшеты", description: "11 inch", price: 1099, stock: 6, rating: 4.8, image: "" },
  { id: nanoid(6), name: "AirPods Pro", category: "Аксессуары", description: "ANC", price: 249, stock: 12, rating: 4.5, image: "" },
  { id: nanoid(6), name: "Apple Watch", category: "Аксессуары", description: "Series 9", price: 399, stock: 9, rating: 4.6, image: ""},
  { id: nanoid(6), name: "Sony XM5", category: "Наушники", description: "Wireless", price: 349, stock: 8, rating: 4.9, image: "" },
  { id: nanoid(6), name: "PlayStation 5", category: "Консоли", description: "1TB", price: 599, stock: 2, rating: 4.9, image: "" },
  { id: nanoid(6), name: "Xbox Series X", category: "Консоли", description: "1TB", price: 549, stock: 3, rating: 4.8, image: "" }
];

function findProductOr404(id, res) {
  const product = products.find(p => p.id === id);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return null;
  }
  return product;
}

// CREATE
app.post("/api/products", (req, res) => {
  const { name, category, description, price, stock, rating, image } = req.body;

  if (!name || !category) {
    return res.status(400).json({ error: "Invalid data" });
  }

  const newProduct = {
    id: nanoid(6),
    name: name.trim(),
    category,
    description,
    price: Number(price),
    stock: Number(stock),
    rating: Number(rating),
    image
  };

  products.push(newProduct);
  res.status(201).json(newProduct);
});

// READ ALL
app.get("/api/products", (req, res) => {
  res.json(products);
});

// READ ONE
app.get("/api/products/:id", (req, res) => {
  const product = findProductOr404(req.params.id, res);
  if (!product) return;
  res.json(product);
});

// UPDATE
app.patch("/api/products/:id", (req, res) => {
  const product = findProductOr404(req.params.id, res);
  if (!product) return;

  Object.assign(product, req.body);
  res.json(product);
});

// DELETE
app.delete("/api/products/:id", (req, res) => {
  const exists = products.some(p => p.id === req.params.id);
  if (!exists) return res.status(404).json({ error: "Product not found" });

  products = products.filter(p => p.id !== req.params.id);
  res.status(204).send();
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});