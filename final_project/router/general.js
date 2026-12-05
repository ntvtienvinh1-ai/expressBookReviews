const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = 'http://localhost:5000';

// Promise lấy dữ liệu sách
const getBooks = () => new Promise((resolve) => resolve(books));

public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;
  if (!username || !password) {
    return res.status(400).json({message: "Username and password are required"});
  }
  const exists = users.filter((user) => user.username === username);
  if (exists.length > 0) {
    return res.status(409).json({message: "User already exists!"});
  }
  users.push({username: username, password: password});
  return res.status(200).json({message: "User successfully registered. Now you can login"});
});

// Get the book list available in the shop
public_users.get('/', async (req, res) => {
  const list = await getBooks();
  return res.status(200).send(JSON.stringify(list, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', (req, res) => {
  getBooks().then((list) => {
    const book = list[req.params.isbn];
    if (book) {
      return res.status(200).send(JSON.stringify(book, null, 4));
    }
    return res.status(404).json({message: "Book not found"});
  });
});

// Get book details based on author
public_users.get('/author/:author', async (req, res) => {
  const list = await getBooks();
  const author = req.params.author.toLowerCase();
  const result = {};
  Object.keys(list).forEach((key) => {
    if (list[key].author.toLowerCase() === author) {
      result[key] = list[key];
    }
  });
  if (Object.keys(result).length > 0) {
    return res.status(200).send(JSON.stringify(result, null, 4));
  }
  return res.status(404).json({message: "No books found for this author"});
});

// Get all books based on title
public_users.get('/title/:title', async (req, res) => {
  const list = await getBooks();
  const title = req.params.title.toLowerCase();
  const result = {};
  Object.keys(list).forEach((key) => {
    if (list[key].title.toLowerCase() === title) {
      result[key] = list[key];
    }
  });
  if (Object.keys(result).length > 0) {
    return res.status(200).send(JSON.stringify(result, null, 4));
  }
  return res.status(404).json({message: "No books found with this title"});
});

// Get book review
public_users.get('/review/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
  }
  return res.status(404).json({message: "Book not found"});
});

// ===== Axios client: lấy sách qua API (async/await và promise callbacks) =====

// Tất cả sách (async/await)
const getAllBooksAxios = async () => {
  const response = await axios.get(`${BASE_URL}/`);
  return response.data;
};

// Theo ISBN (promise callbacks)
const getBookByISBNAxios = (isbn) => {
  return axios.get(`${BASE_URL}/isbn/${isbn}`)
    .then((response) => response.data)
    .catch((error) => { throw new Error(error.message); });
};

// Theo tác giả (async/await)
const getBooksByAuthorAxios = async (author) => {
  const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
  return response.data;
};

// Theo tiêu đề (async/await)
const getBooksByTitleAxios = async (title) => {
  const response = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
  return response.data;
};

module.exports.general = public_users;
module.exports.getAllBooksAxios = getAllBooksAxios;
module.exports.getBookByISBNAxios = getBookByISBNAxios;
module.exports.getBooksByAuthorAxios = getBooksByAuthorAxios;
module.exports.getBooksByTitleAxios = getBooksByTitleAxios;