class PostsManager {
    constructor() {
        this.currentPage = 1;
        this.limit = 5;
        this.loadedComments = new Set();
        this.init();
    }

    init() {
        this.loadPosts();
    }

    async loadPosts() {
        const container = document.getElementById('postsContainer');
        container.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
                <p>Загружаем статьи</p>
            </div>
        `;

        try {
            const params = new URLSearchParams({
                page: this.currentPage,
                limit: this.limit
            });

            const response = await fetch(`/api/posts?${params}`);
            const data = await response.json();

            this.renderPosts(data.data);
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

    renderPosts(posts) {
        const container = document.getElementById('postsContainer');
        
        container.innerHTML = posts.map(post => `
            <div class="post-card" id="post-${post.id}">
                <div class="post-header">
                    <div>
                        <h2>${post.title}</h2>
                        <div class="post-meta">
                            Автор: ${post.author} | ${new Date(post.date).toLocaleDateString()} 
                            | ${post.likes} лайков
                        </div>
                    </div>
                </div>
                
                <div class="post-content">
                    <p>${post.content}</p>
                </div>

                <div class="comments-section" id="comments-${post.id}">
                    <button onclick="postsManager.loadComments(${post.id})" 
                            class="btn btn-secondary"
                            id="loadComments-${post.id}">
                        Загрузить комментарии
                    </button>
                    <div id="commentsContent-${post.id}"></div>
                </div>
            </div>
        `).join('');
    }

    async loadComments(postId) {
        const button = document.getElementById(`loadComments-${postId}`);
        const content = document.getElementById(`commentsContent-${postId}`);
        
        button.innerHTML = '<div class="spinner small"></div> Загрузка';
        button.disabled = true;

        try {
            const response = await fetch(`/api/posts/${postId}/comments`);
            const data = await response.json();

            this.renderComments(postId, data.data);
            this.loadedComments.add(postId);
            
            button.style.display = 'none';
        } catch (error) {
            content.innerHTML = `<p class="error">Ошибка загрузки комментариев: ${error.message}</p>`;
            button.innerHTML = 'Попробовать снова';
            button.disabled = false;
        }
    }

    renderComments(postId, comments) {
        const content = document.getElementById(`commentsContent-${postId}`);
        
        if (comments.length === 0) {
            content.innerHTML = '<p>Комментариев пока нет</p>';
            return;
        }

        content.innerHTML = `
            <h4>Комментарии (${comments.length})</h4>
            ${comments.map(comment => `
                <div class="comment">
                    <strong>${comment.author}</strong>
                    <span class="post-meta">${new Date(comment.date).toLocaleString()}</span>
                    <p>${comment.text}</p>
                </div>
            `).join('')}
        `;
    }

    renderPagination(pagination) {
        const container = document.getElementById('postsPagination');
        let html = '';

        if (pagination.hasPrev) {
            html += `<button onclick="postsManager.goToPage(${pagination.current - 1})">Назад</button>`;
        }

        for (let i = 1; i <= pagination.totalPages; i++) {
            if (i === pagination.current) {
                html += `<button class="active">${i}</button>`;
            } else if (i >= pagination.current - 2 && i <= pagination.current + 2) {
                html += `<button onclick="postsManager.goToPage(${i})">${i}</button>`;
            }
        }

        if (pagination.hasNext) {
            html += `<button onclick="postsManager.goToPage(${pagination.current + 1})">Вперед</button>`;
        }

        container.innerHTML = html;
    }

    goToPage(page) {
        this.currentPage = page;
        this.loadPosts();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

const postsManager = new PostsManager();