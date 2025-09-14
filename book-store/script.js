// База данных книг
const books = [
    { title: "Война и мир", author: "Л.Н. Толстой", category: "Роман", year: 1869, price: 500 },
    { title: "Преступление и наказание", author: "Ф.М. Достоевский", category: "Роман", year: 1866, price: 400 },
    { title: "Мастер и Маргарита", author: "М.А. Булгаков", category: "Фантастика", year: 1967, price: 450 },
    { title: "1984", author: "Дж. Оруэлл", category: "Антиутопия", year: 1949, price: 300 },
];

// ----------------- Пользовательский интерфейс -----------------
function displayBooks(list) {
    const bookList = document.getElementById("bookList");
    bookList.innerHTML = "";
    list.forEach((book, index) => {
        const card = document.createElement("div");
        card.className = "bookCard";
        card.innerHTML = `
            <h3>${book.title}</h3>
            <p>Автор: ${book.author}</p>
            <p>Категория: ${book.category}</p>
            <p>Год: ${book.year}</p>
            <p>Цена: ${book.price} ₽</p>
            <p>Статус: ${book.status || "доступна"}</p>
            ${document.getElementById("adminPanel").style.display === "block" 
                ? `<button onclick="editBook(${index})">Редактировать</button>
                   <button onclick="deleteBook(${index})">Удалить</button>` 
                : `<button onclick="buyBook(${index})">Купить</button>
                   <select id="rentSelect${index}">
                       <option value="">Арендовать</option>
                       <option value="2weeks">2 недели</option>
                       <option value="1month">1 месяц</option>
                       <option value="3months">3 месяца</option>
                   </select>
                   <button onclick="rentBook(${index})">Ок</button>`}
        `;
        bookList.appendChild(card);
    });
}

// ----------------- Фильтры -----------------
function populateFilters() {
    const categories = ["all", ...new Set(books.map(b => b.category))];
    const authors = ["all", ...new Set(books.map(b => b.author))];
    const years = ["all", ...new Set(books.map(b => b.year))];

    const categorySelect = document.getElementById("categoryFilter");
    categorySelect.innerHTML = `<option value="all">Все</option>`;
    categories.forEach(c => categorySelect.innerHTML += `<option value="${c}">${c}</option>`);

    const authorSelect = document.getElementById("authorFilter");
    authorSelect.innerHTML = `<option value="all">Все</option>`;
    authors.forEach(a => authorSelect.innerHTML += `<option value="${a}">${a}</option>`);

    const yearSelect = document.getElementById("yearFilter");
    yearSelect.innerHTML = `<option value="all">Все</option>`;
    years.forEach(y => yearSelect.innerHTML += `<option value="${y}">${y}</option>`);
}

function filterBooks() {
    const category = document.getElementById("categoryFilter").value;
    const author = document.getElementById("authorFilter").value;
    const year = document.getElementById("yearFilter").value;

    const filtered = books.filter(book => 
        (category === "all" || book.category === category) &&
        (author === "all" || book.author === author) &&
        (year === "all" || book.year == year)
    );
    displayBooks(filtered);
}

document.getElementById("categoryFilter").addEventListener("change", filterBooks);
document.getElementById("authorFilter").addEventListener("change", filterBooks);
document.getElementById("yearFilter").addEventListener("change", filterBooks);

// ----------------- Покупка и аренда -----------------
function buyBook(index) {
    const book = books[index];
    if (book.status === "продана") { alert("Эта книга уже продана!"); return; }
    book.status = "продана";
    alert(`Вы купили книгу: ${book.title}`);
    displayBooks(books);
}

function rentBook(index) {
    const book = books[index];
    const select = document.getElementById(`rentSelect${index}`);
    const period = select.value;

    if (!period) { alert("Выберите срок аренды!"); return; }
    if (book.status === "арендуется") { alert("Эта книга уже арендована!"); return; }

    book.status = "арендуется";
    book.rentPeriod = period;
    alert(`Вы арендовали книгу: ${book.title} на срок: ${period}`);
    displayBooks(books);

    let timeMs;
    if (period === "2weeks") timeMs = 2000;
    if (period === "1month") timeMs = 4000;
    if (period === "3months") timeMs = 6000;

    setTimeout(() => {
        book.status = "доступна";
        delete book.rentPeriod;
        displayBooks(books);
        alert(`Срок аренды книги "${book.title}" завершён!`);
    }, timeMs);
}

// ----------------- Админка -----------------
document.getElementById("userViewBtn").addEventListener("click", () => {
    document.getElementById("filters").style.display = "block";
    document.getElementById("bookList").style.display = "flex";
    document.getElementById("adminPanel").style.display = "none";
    displayBooks(books);
});

document.getElementById("adminViewBtn").addEventListener("click", () => {
    document.getElementById("filters").style.display = "none";
    document.getElementById("bookList").style.display = "flex";
    document.getElementById("adminPanel").style.display = "block";
    displayBooks(books);
});

// Добавление книги
document.getElementById("addBookBtn").addEventListener("click", () => {
    const title = document.getElementById("newTitle").value;
    const author = document.getElementById("newAuthor").value;
    const category = document.getElementById("newCategory").value;
    const year = parseInt(document.getElementById("newYear").value);
    const price = parseFloat(document.getElementById("newPrice").value);

    if (!title || !author || !category || !year || !price) { alert("Заполните все поля!"); return; }

    books.push({ title, author, category, year, price, status: "доступна" });
    populateFilters();
    displayBooks(books);
    alert("Книга добавлена!");
});

// Удаление книги
function deleteBook(index) {
    if (confirm(`Вы точно хотите удалить книгу "${books[index].title}"?`)) {
        books.splice(index, 1);
        populateFilters();
        displayBooks(books);
    }
}

// Редактирование книги
function editBook(index) {
    const newPrice = prompt("Введите новую цену книги:", books[index].price || 0);
    const newStatus = prompt("Введите новый статус (доступна, арендуется, продана):", books[index].status || "доступна");
    if (newPrice) books[index].price = parseFloat(newPrice);
    if (newStatus) books[index].status = newStatus;
    displayBooks(books);
}

// ----------------- Напоминания об аренде -----------------
function checkRentals() {
    books.forEach(book => {
        if (book.status === "арендуется") {
            console.log(`Напоминание: книга "${book.title}" арендуется, срок скоро заканчивается.`);
        }
    });
}

setInterval(checkRentals, 10000); // каждые 10 секунд для теста

// Инициализация
populateFilters();
displayBooks(books);