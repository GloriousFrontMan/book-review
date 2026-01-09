const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
  if (!username) return false;
  // username is valid if it is not already taken
  return !users.some(user => user.username === username);
}

const authenticatedUser = (username,password)=>{ //returns boolean
  return users.some(user => user.username === username && user.password === password);
}

//only registered users can login
regd_users.post("/login", (req,res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({message: "Username and password are required"});
  }
  if (authenticatedUser(username, password)) {
    let token = jwt.sign({username: username}, 'access', {expiresIn: 60*60});
    req.session.authorization = {accessToken: token, username: username};
    return res.status(200).json({message: "Login successful"});
  } else {
    return res.status(401).json({message: "Invalid Login. Check username and password"});
  }
});

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const username = req.session && req.session.authorization ? req.session.authorization.username : null;
  if (!username) return res.status(401).json({message: "User not logged in"});
  const review = req.body.review;
  const book = books[isbn];
  if (!book) return res.status(404).json({message: "Book not found"});

  if (review) {
    book.reviews[username] = review;
    return res.status(200).json({message: "Review added/updated", reviews: book.reviews});
  } else {
    if (book.reviews[username]) {
      delete book.reviews[username];
      return res.status(200).json({message: "Review deleted", reviews: book.reviews});
    } else {
      return res.status(400).json({message: "No review to delete"});
    }
  }
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;