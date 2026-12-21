
const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// MongoDB connection
const DB_URL = "mongodb://127.0.0.1:27017/libraryDB";

// Book Schema
const bookSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    author: {
        type: String,
        required: true
    },
    genre: {
        type: String,
        required: true
    },
    publishedYear: {
        type: Number,
        required: true
    }
});

// Book Model
const Book = mongoose.model("Book", bookSchema);

// CREATE - Add a new book
app.post("/books", async (req, res) => {
    try {
        const book = new Book(req.body);
        const savedBook = await book.save();

        res.status(201).json({
            message: "Book added successfully",
            book: savedBook
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// READ - Get all books
app.get("/books", async (req, res) => {
    try {
        const books = await Book.find();

        res.status(200).json(books);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// UPDATE - Update book by ID
app.put("/books/:id", async (req, res) => {
    try {
        const id = req.params.id;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid MongoDB ID"
            });
        }

        const updatedBook = await Book.findByIdAndUpdate(
            id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!updatedBook) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        res.status(200).json({
            message: "Book updated successfully",
            book: updatedBook
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// DELETE - Delete book by ID
app.delete("/books/:id", async (req, res) => {
    try {
        const id = req.params.id;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid MongoDB ID"
            });
        }

        const deletedBook = await Book.findByIdAndDelete(id);

        if (!deletedBook) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        res.status(200).json({
            message: "Book deleted successfully",
            book: deletedBook
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Connect MongoDB and start server
mongoose.connect(DB_URL)
    .then(() => {
        console.log("MongoDB Connected Successfully");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error);
    });
