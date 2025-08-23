# Minesweeper Game 💣

A classic HTML/CSS/JavaScript implementation of Minesweeper with modern features and local leaderboard system.

## 🎮 Play Online

**[Play the game here](https://chuckorange.github.io/MineSweeper)**

## ✨ Features

- **Three Difficulty Levels**
  - Beginner (9×9, 10 mines)
  - Intermediate (16×16, 40 mines) 
  - Expert (16×30, 99 mines)

- **Advanced Gameplay**
  - Classic left-click to reveal cells
  - Right-click to flag potential mines
  - Middle-click chord functionality (reveal surrounding cells)
  - Automatic cascade revealing for empty areas

- **Leaderboard System**
  - Local score tracking with persistent storage
  - Top 10 best times per difficulty level
  - Win statistics showing time and rank
  - Score history with dates

- **Additional Features**
  - "Reveal All" button to see complete solution
  - Real-time timer and mine counter
  - Responsive design for mobile and desktop
  - Classic Windows Minesweeper visual style
  - Smooth animations and visual feedback

## 🎯 How to Play

1. **Objective**: Clear the board without hitting any mines
2. **Left Click**: Reveal a cell
3. **Right Click**: Flag/unflag a suspected mine
4. **Middle Click**: On revealed numbers to quickly reveal surrounding cells (if enough flags are placed)
5. **Win Condition**: Reveal all non-mine cells
6. **Numbers**: Show how many mines are adjacent to that cell

## 🏆 Leaderboard

- Scores are saved locally in your browser
- Top 10 times tracked for each difficulty
- View leaderboard by clicking the green "Leaderboard" button
- Your latest score is highlighted when you win

## 🔧 Technical Details

- **Pure HTML/CSS/JavaScript** - No frameworks or dependencies
- **LocalStorage** - Persistent score saving
- **Responsive Design** - Works on desktop and mobile
- **Modern ES6+** - Clean, maintainable code structure

## 📁 Project Structure

```
├── index.html              # Main game interface
├── styles.css              # Classic minesweeper styling
├── script.js               # Complete game logic and leaderboard
├── minesweeper-project-plan.md  # Development documentation
└── README.md               # This file
```

## 🎨 Screenshots

*Classic Windows-style interface with modern enhancements*

## 🚀 Local Development

1. Clone the repository:
   ```bash
   git clone https://github.com/chuckorange/MineSweeper.git
   ```

2. Open `index.html` in your browser or serve with a local server:
   ```bash
   python3 -m http.server 8000
   ```

3. Navigate to `http://localhost:8000`

## 🤝 Contributing

Feel free to fork this project and submit pull requests for improvements!

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

---

Made with ❤️ by [chuckorange](https://github.com/chuckorange)