class ProductsManager {
    constructor() {
        this.currentPage = 1;
        this.limit = 12;
        this.fields = ['name', 'price', 'category'];
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadProducts();
    }

    bindEvents() {
        document.getElementById('applyFilters').addEventListener('click', () => {
            this.applyFilters();
        });

        document.getElementById('limit').addEventListener('change', (e) => {
            this.limit = parseInt(e.target.value);
            this.currentPage = 1;
            this.loadProducts();
        });
    }

    applyFilters() {
        const fieldsSelect = document.getElementById('fields');
        this.fields = Array.from(fieldsSelect.selectedOptions).map(option => option.value);
        this.currentPage = 1;
        this.loadProducts();
    }

    async loadProducts() {
        const container = document.getElementById('productsContainer');
        container.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
                <p>Загружаем товары</p>
            </div>
        `;

        try {
            const params = new URLSearchParams({
                page: this.currentPage,
                limit: this.limit,
                ...(this.fields.length && { fields: this.fields.join(',') })
            });

            const response = await fetch(`/api/products?${params}`);
            const data = await response.json();

            this.renderProducts(data.data);
            this.renderPagination(data.pagination);
        } catch (error) {
            container.innerHTML = `
                <div class="error-message">
                    <h3>Ошибка загрузки</h3>
                    <p>${error.message}</p>
                </div>
            `;
        }
    }

    renderProducts(products) {
        const container = document.getElementById('productsContainer');
        
        if (products.length === 0) {
            container.innerHTML = '<p>Товары не найдены</p>';
            return;
        }

        container.innerHTML = products.map(product => `
            <div class="product-card">
                <img src="https://i.pinimg.com/736x/1f/51/de/1f51ded826cb5935a2b4879ffb37ed4a.jpg" 
                     alt="${product.name}" class="product-image">
                <div class="product-info">
                    ${product.name ? `<h3>${product.name}</h3>` : ''}
                    ${product.price ? `<div class="product-price">${product.price} ₽</div>` : ''}
                    ${product.category ? `<span class="product-category">${product.category}</span>` : ''}
                    ${product.rating ? `
                        <div class="product-rating">
                            Рейтинг: ${product.rating} (${product.reviews} отзывов)
                        </div>
                    ` : ''}
                    ${product.description ? `<p>${product.description}</p>` : ''}
                    ${product.inStock !== undefined ? `
                        <div class="stock-status ${product.inStock ? 'in-stock' : 'out-of-stock'}">
                            ${product.inStock ? 'В наличии' : 'Нет в наличии'}
                        </div>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }

    renderPagination(pagination) {
        const container = document.getElementById('pagination');
        let html = '';

        if (pagination.hasPrev) {
            html += `<button onclick="productsManager.goToPage(${pagination.current - 1})">Назад</button>`;
        }

        for (let i = 1; i <= pagination.pages; i++) {
            if (i === pagination.current) {
                html += `<button class="active">${i}</button>`;
            } else if (i >= pagination.current - 2 && i <= pagination.current + 2) {
                html += `<button onclick="productsManager.goToPage(${i})">${i}</button>`;
            }
        }

        if (pagination.hasNext) {
            html += `<button onclick="productsManager.goToPage(${pagination.current + 1})">Вперед</button>`;
        }

        container.innerHTML = html;
    }

    goToPage(page) {
        this.currentPage = page;
        this.loadProducts();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

const productsManager = new ProductsManager();