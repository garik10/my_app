document.addEventListener('DOMContentLoaded', () => {
  const wordBox = document.getElementById("wordBox");
  const translationBox = document.getElementById("translationBox");
  const translateBtn = document.getElementById("translateBtn");
  const nextBtn = document.getElementById("nextBtn");
  const startBtn = document.getElementById("startBtn");
  const endBtn = document.getElementById("endBtn");
  const progressBar = document.getElementById("progressBar");
  const progressBarFill = document.querySelector(".progress-bar-fill");
  const statsText = document.getElementById("statsText");
  const statsMessage = document.getElementById("statsMessage");

  let currentWord = null;
  let seenWords = [];
  let unknownWords = new Set();
  let sessionActive = false;

  async function fetchWord() {
    try {
      const res = await fetch("/random-word");
      if (!res.ok) throw new Error("Network error");
      
      const data = await res.json();
      currentWord = data.word;
      
      // Check if we have valid words
      if (currentWord.english === "Please add words first") {
        wordBox.textContent = currentWord.english;
        translationBox.textContent = currentWord.armenian;
        translateBtn.disabled = true;
        nextBtn.disabled = true;
        return;
      }
      
      seenWords.push(currentWord.english);
      typeWord(currentWord.english);
      translationBox.textContent = "";
      translateBtn.disabled = false;
      nextBtn.disabled = false;
    } catch (error) {
      console.error("Error fetching word:", error);
      wordBox.textContent = "Please add words first";
      translationBox.textContent = "Խնդրում ենք նախ ավելացնել բառեր";
      translateBtn.disabled = true;
      nextBtn.disabled = true;
    }
  }

  function typeWord(text) {
    wordBox.textContent = "";
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        wordBox.textContent += text[i];
        i++;
      } else {
        clearInterval(interval);
      }
    }, 300 / text.length);
  }

  translateBtn.onclick = () => {
    if (currentWord && currentWord.armenian) {
      // Show translation immediately without typing effect
      translationBox.textContent = currentWord.armenian;
      unknownWords.add(currentWord.english);
    }
  };

  nextBtn.onclick = () => {
    if (sessionActive) {
      fetchWord();
    }
  };

  startBtn.onclick = () => {
    sessionActive = true;
    seenWords = [];
    unknownWords = new Set();
    if (progressBar) progressBar.style.display = "none";
    if (statsText) statsText.textContent = "";
    if (statsMessage) statsMessage.textContent = "";
    startBtn.style.display = "none";
    endBtn.style.display = "inline-block";
    translateBtn.style.display = "inline-block";
    nextBtn.style.display = "inline-block";
    translateBtn.disabled = false;
    nextBtn.disabled = false;
    fetchWord();
  };

  endBtn.onclick = () => {
    sessionActive = false;
    const total = seenWords.length;
    const unknown = unknownWords.size;
    const known = total - unknown;
    const percent = total > 0 ? ((known / total) * 100).toFixed(2) : 0;

    let message = "";
    let messageColor = "#333";
    
    if (percent <= 20) {
      message = "Very poor result. You need to study and review the words more. Don't give up, try again!";
      messageColor = "#ff0000"; // Red
    } else if (percent <= 40) {
      message = "Poor result, but you can improve. Focus on the words you didn't know and try again.";
      messageColor = "#ff6200"; // Orange
    } else if (percent <= 60) {
      message = "Average result. Keep studying, and your results will improve. Focus on your weak points.";
      messageColor = "#ffc107"; // Yellow
    } else if (percent <= 80) {
      message = "Good result. You know many words, but there's room for improvement. Keep it up!";
      messageColor = "#28a745"; // Green
    } else {
      message = "Excellent result. You're a master at learning words. Keep going and try harder words!";
      messageColor = "#007bff"; // Blue
    }

    if (progressBar) progressBar.style.display = "block";
    if (progressBarFill) {
      progressBarFill.style.width = `${percent}%`;
      progressBarFill.style.background = messageColor;
    }
    if (statsText) statsText.innerHTML = `You've seen ${total} words, of which you knew ${known} words.<br>Percentage: ${percent}%`;
    if (statsMessage) {
      statsMessage.textContent = message;
      statsMessage.style.color = messageColor;
    }

    startBtn.style.display = "inline-block";
    endBtn.style.display = "none";
    translateBtn.style.display = "none";
    nextBtn.style.display = "none";
    wordBox.textContent = "";
    translationBox.textContent = "";
  };
});