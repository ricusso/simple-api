const express = require('express');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(cors());

const limiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 5,
    message: { error: 'Слишком много запросов' },
    standardHeaders: true,
    legacyHeaders: false,
});

app.use('/slow', limiter);

const generateProducts = () => {
    const products = [];
    const categories = ['Электроника', 'Одежда', 'Книги', 'Спорт', 'Дом', 'Красота'];
    
    for (let i = 1; i <= 100; i++) {
        products.push({
            id: i,
            name: `Товар ${i}`,
            price: (Math.random() * 1000 + 10).toFixed(2),
            category: categories[Math.floor(Math.random() * categories.length)],
            description: `Премиальный товар с исключительными характеристиками и дизайном.`,
            inStock: Math.random() > 0.1,
            image: `https://i.pinimg.com/736x/1f/51/de/1f51ded826cb5935a2b4879ffb37ed4a.jpg`,
            rating: (Math.random() * 5).toFixed(1),
            reviews: Math.floor(Math.random() * 150)
        });
    }
    return products;
};

const generatePosts = () => {
    const posts = [];
    for (let i = 1; i <= 20; i++) {
        posts.push({
            id: i,
            title: `Статья ${i}`,
            content: `Глубокие размышления и перспективы о современном дизайне и технологиях. Минимализм встречается с функциональностью в этом комплексном анализе.`,
            author: `Автор ${Math.floor(Math.random() * 5) + 1}`,
            date: new Date(Date.now() - Math.random() * 10000000000).toISOString().split('T')[0],
            likes: Math.floor(Math.random() * 100)
        });
    }
    return posts;
};

const generateComments = (postId) => {
    const comments = [];
    const commentCount = Math.floor(Math.random() * 5) + 2;
    for (let i = 1; i <= commentCount; i++) {
        comments.push({
            id: `${postId}-${i}`,
            postId: postId,
            author: `Пользователь ${Math.floor(Math.random() * 10) + 1}`,
            text: `Проницательная точка зрения, добавляющая ценный контекст к обсуждению.`,
            date: new Date(Date.now() - Math.random() * 5000000000).toISOString()
        });
    }
    return comments;
};

const products = generateProducts();
const posts = generatePosts();

const cacheControl = (req, res, next) => {
    res.set('Cache-Control', 'public, max-age=60');
    next();
};

app.get('/slow', cacheControl, (req, res) => {
    setTimeout(() => {
        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Медленная страница</title>
                <link rel="stylesheet" href="/styles.css">
            </head>
            <body>
                <div class="container">
                    <div class="success-message">
                        <h1>Запрос обработан</h1>
                        <p>Защищено ограничением частоты запросов</p>
                        <p class="timestamp">${new Date().toLocaleTimeString()}</p>
                    </div>
                    <div class="navigation">
                        <a href="/" class="btn btn-primary">Главная</a>
                        <a href="/slow" class="btn btn-secondary">Обновить</a>
                    </div>
                </div>
            </body>
            </html>
        `);
    }, 500);
});

app.get('/products', cacheControl, (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const fields = req.query.fields ? req.query.fields.split(',') : null;
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    let paginatedProducts = products.slice(startIndex, endIndex);
    
    if (fields) {
        paginatedProducts = paginatedProducts.map(product => {
            const filteredProduct = {};
            fields.forEach(field => {
                if (product[field] !== undefined) {
                    filteredProduct[field] = product[field];
                }
            });
            return filteredProduct;
        });
    }
    
    const pagination = {
        current: page,
        limit: limit,
        total: products.length,
        pages: Math.ceil(products.length / limit),
        hasNext: endIndex < products.length,
        hasPrev: page > 1
    };
    
    res.render('products', {
        products: paginatedProducts,
        pagination: pagination,
        title: 'Товары'
    });
});

app.get('/api/products', cacheControl, (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const fields = req.query.fields ? req.query.fields.split(',') : null;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    let paginatedProducts = products.slice(startIndex, endIndex);
    
    if (fields) {
        paginatedProducts = paginatedProducts.map(product => {
            const filteredProduct = {};
            fields.forEach(field => {
                if (product[field] !== undefined) {
                    filteredProduct[field] = product[field];
                }
            });
            return filteredProduct;
        });
    }
    
    res.json({
        data: paginatedProducts,
        pagination: {
            page: page,
            limit: limit,
            total: products.length,
            totalPages: Math.ceil(products.length / limit),
            hasNext: endIndex < products.length,
            hasPrev: page > 1
        }
    });
});

app.get('/api/posts', cacheControl, (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    const paginatedPosts = posts.slice(startIndex, endIndex).map(post => {
        const { ...postWithoutComments } = post;
        return postWithoutComments;
    });
    
    res.json({
        data: paginatedPosts,
        pagination: {
            page: page,
            limit: limit,
            total: posts.length,
            totalPages: Math.ceil(posts.length / limit),
            hasNext: endIndex < posts.length,
            hasPrev: page > 1
        }
    });
});

app.get('/api/posts/:id/comments', cacheControl, (req, res) => {
    const postId = parseInt(req.params.id);
    setTimeout(() => {
        const comments = generateComments(postId);
        res.json({
            data: comments,
            postId: postId
        });
    }, 1000);
});

app.get('/', cacheControl, (req, res) => {
    res.render('index', { title: 'Главная' });
});

app.get('/posts', cacheControl, (req, res) => {
    res.render('posts', { title: 'Журнал' });
});

app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});