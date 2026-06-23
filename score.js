/**
 * @file score.js
 * @brief Логика очков, комбо-множителей и состояния игры.
 */

const Score = {
  points: 0,
  comboMultipliers: [],
  gameOver: false,

  /** Штраф за выстрел */
  addShotPenalty() {
    this.points = Math.max(0, this.points - 10);
  },

  /** Штраф за время (каждый кадр) */
  addTimePenalty() {
    this.points = Math.max(0, this.points - 0.005);
  },

  /** Попадание в метеор – начисление очков с комбо-бонусом */
  addMeteorHit() {
    this.addPoints();
    this.comboMultipliers.push(400);
  },

  /** Обезвреживание мины – дополнительные очки */
  addMineDefused() {
    this.points += 50;
  },

  /** Расчёт бонуса: произведение активных множителей */
  addPoints() {
    let bonus = 1;
    const n = this.comboMultipliers.length;
    for (let i = 0; i < n; i++) {
      bonus *= (this.comboMultipliers[i] + 200) / 200;
    }
    this.points += bonus * 100;
    this.points = Math.max(0, this.points);
  },

  /** Обновление комбо: уменьшение всех множителей на 1, удаление нулевых */
  updateCombo() {
    const n = Score.comboMultipliers.length;
    for (let i = 0; i < n; i++) {
      Score.comboMultipliers[i] -= 1;
    }
    this.comboMultipliers = this.comboMultipliers.filter(x => x > 0);
  },

  /** Сброс состояния (очки, комбо, gameOver) */
  reset() {
    this.points = 0;
    this.comboMultipliers = [];
    this.gameOver = false;
  },

  /** Установка флага Game Over */
  setGameOver() {
    this.gameOver = true;
    console.log("GAME OVER! Итоговые очки:", Math.floor(this.points));
  }
};