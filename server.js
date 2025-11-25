const express = require("express");
const session = require("express-session");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 8001;

// ===== CONFIG =====
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({ 
    secret: "secret-key", 
    resave: false, 
    saveUninitialized: true,
    cookie: { secure: false } 
  })
);
app.use(express.static("public"));

// ===== USERS =====
const USERS = [
  { username: "garik", password: "1234" },
{ username: "1", password: "2" },
  { username: "admin", password: "admin" },
];


// ===== AUTH MIDDLEWARE =====
function authMiddleware(req, res, next) {
  if (req.session.user) return next();
  res.redirect("/login.html");
}

// Redirect root to login or hub if session exists
app.get("/", (req, res) => {
  if (req.session.user) {
    return res.redirect("/hub.html");
  }
  res.redirect("/login.html");
});

// ===== LOGIN =====
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = USERS.find(u => u.username === username && u.password === password);
  if (user) {
    req.session.user = user.username;
    return res.json({ success: true });
  }
  res.json({ success: false, message: "Invalid username or password" });
});

// ===== LOGOUT =====
app.post("/logout", (req, res) => {
  req.session.destroy(() => res.json({ success: true }));
});

// ===== WORDS =====
const WORDS_FILE = path.join(__dirname, "words.txt");

// Ensure words.txt file exists
if (!fs.existsSync(WORDS_FILE)) {
  fs.writeFileSync(WORDS_FILE, "");
}

function loadWords() {
  try {
    return fs.readFileSync(WORDS_FILE, "utf8")
      .split("\n")
      .map(w => w.trim())
      .filter(Boolean)
      .map(w => {
        const parts = w.split(" - ");
        return { 
          english: parts[0] ? parts[0].trim() : "", 
          armenian: parts[1] ? parts[1].trim() : "" 
        };
      })
      .filter(w => w.english && w.armenian);
  } catch (error) {
    console.error("Error loading words:", error);
    return [];
  }
}

// add to words.txt from data server
app.post("/data", authMiddleware, (req, res) => {
  const { line } = req.body;
  if (line && line.trim()) {
    try {
      fs.appendFileSync(WORDS_FILE, line.trim() + "\n");
      return res.json({ success: true, message: "Successfully saved" });
    } catch (error) {
      return res.json({ success: false, message: "Error saving word" });
    }
  }
  res.json({ success: false, message: "Empty line" });
});

function getRandomWord(req) {
  const words = loadWords();
  
  if (words.length === 0) {
    return null;
  }
  
  if (!req.session.usedWords) {
    req.session.usedWords = [];
  }
  
  // Reset if all words have been used
  if (req.session.usedWords.length >= words.length) {
    req.session.usedWords = [];
  }
  
  const availableWords = words.filter(w => !req.session.usedWords.includes(w.english));
  
  if (availableWords.length === 0) {
    req.session.usedWords = [];
    return words[0];
  }
  
  const randomIndex = Math.floor(Math.random() * availableWords.length);
  const selectedWord = availableWords[randomIndex];
  
  req.session.usedWords.push(selectedWord.english);
  return selectedWord;
}

app.get("/random-word", authMiddleware, (req, res) => {
  const word = getRandomWord(req);
  
  if (!word) {
    return res.json({ 
      word: { 
        english: "Please add words first", 
        armenian: "Խնդրում ենք նախ ավելացնել բառեր" 
      } 
    });
  }
  
  res.json({ word });

});

// ===== LINUX COURSE QUIZ SYSTEM =====

// Ստեղծել quizzes դիրեկտորիա, եթե չկա
const QUIZZES_DIR = path.join(__dirname, 'quizzes');
if (!fs.existsSync(QUIZZES_DIR)) {
    fs.mkdirSync(QUIZZES_DIR);
}

// Ստատիկ ֆայլերի սerving quizzes դիրեկտորիայից
app.use('/quizzes', express.static('quizzes'));

// Երթուղի course.html-ի համար
app.get("/course.html", authMiddleware, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'course.html'));
});

// Երթուղի quiz.html-ի համար
app.get("/quiz.html", authMiddleware, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'quiz.html'));
});

// ===== START SERVER =====

// ===== START SERVER =====
const server = app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Closing server...');
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Closing server...');
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});
