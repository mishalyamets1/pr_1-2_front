// Импортируем Express и создаём приложение
const express = require('express');
const app = express();
const port = 3000; // Порт, на котором будет работать сервер

// Включаем парсинг JSON в теле запросов
app.use(express.json());

// Массив с товарами (имитация базы данных)
let products = [
    { id: 1, name: 'Ноутбук', price: 80000 },
    { id: 2, name: 'Смартфон', price: 50000 },
    { id: 3, name: 'Наушники', price: 7000 }
];

// Главная страница API
app.get('/', (req, res) => {
    res.send('API для управления товарами');
});

// Получить список всех товаров
app.get('/products', (req, res) => {
    res.json(products);
});

// Получить товар по id
app.get('/products/:id', (req, res) => {
    const product = products.find(p => p.id == req.params.id);

    if (!product) {
        // Если товар не найден, возвращаем 404
        return res.status(404).json({ message: 'Товар не найден' });
    }

    res.json(product);
});

// Добавить новый товар
app.post('/products', (req, res) => {
    const { name, price } = req.body;

    if (!name || !price) {
        // Проверка на обязательные поля
        return res.status(400).json({ message: 'Название и стоимость обязательны' });
    }
    const newProduct = {
        id: Date.now(), // Генерируем уникальный id
        name,
        price
    };
    products.push(newProduct);
    res.status(201).json(newProduct);
});

// Обновить данные товара по id
app.patch('/products/:id', (req, res) => {
    const product = products.find(p => p.id == req.params.id);

    if (!product) {
        return res.status(404).json({ message: 'Товар не найден' });
    }

    const { name, price } = req.body;

    // Обновляем только переданные поля
    if (name !== undefined) product.name = name;
    if (price !== undefined) product.price = price;

    res.json(product);
});

// Удалить товар по id
app.delete('/products/:id', (req, res) => {
    const product = products.find(p => p.id == req.params.id);

    if (!product) {
        return res.status(404).json({ message: 'Товар не найден' });
    }

    products = products.filter(p => p.id != req.params.id);

    res.json({ message: 'Товар удалён' });
});

// Запуск сервера
app.listen(port, () => {
    console.log(`Сервер запущен на http://localhost:${port}`);
});
