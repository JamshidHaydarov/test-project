import app from './app';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📚 API Endpoints:`);
    console.log(`   POST   /auth/register`);
    console.log(`   POST   /auth/login`);
    console.log(`   GET    /users`);
    console.log(`   GET    /users/:id`);
    console.log(`   PUT    /users/:id`);
    console.log(`   DELETE /users/:id`);
    console.log(`   GET    /books?page=1&limit=10`);
    console.log(`   GET    /books/author/:authorId`);
    console.log(`   POST   /books`);
    console.log(`   PUT    /books/:id`);
    console.log(`   DELETE /books/:id`);
});