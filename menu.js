/**
 * @file menu.js
 * @brief Настройки интерфейса: привязка элементов управления к игровым параметрам.
 */

(() => {
  // --- DOM-элементы ---
  const reloadSpeedSlider = document.getElementById('reloadSpeed');
  const citySizeInput = document.getElementById('citySize');
  const regenCityBtn = document.getElementById('regenCityBtn');
  const resetNloBtn = document.getElementById('resetNloBtn');
  const gameSpeedSlider = document.getElementById('gameSpeed');
  const maxPitchInput = document.getElementById('maxPitch');
  const mineTimeSlider = document.getElementById('mineTime');
  const maxMinesInput = document.getElementById('maxMines');
  const resetGameBtn = document.getElementById('resetGameBtn');

  // --- Глобальные настройки (доступны другим модулям) ---
  window.projectileSpeed = parseFloat(gameSpeedSlider.value);
  window.reloadTimeFrames = 60;
  window.mineTimerFrames = 60 * 60;
  window.maxMines = parseInt(maxMinesInput.value, 10) || 5;

  /** Создаёт начальные мины (не более 3) */
  function createInitialMines(matrix, maxCount) {
    const count = Math.min(maxCount, 3);
    for (let i = 0; i < count; i++) {
      const mine = City.spawnMine(matrix, mines);
      if (mine) mines.push(mine);
      else break;
    }
  }

  // --- Обработчики ---

  // Скорость снарядов
  gameSpeedSlider.addEventListener('input', () => {
    window.projectileSpeed = parseFloat(gameSpeedSlider.value);
  });

  // Перезарядка (в кадрах)
  reloadSpeedSlider.addEventListener('input', () => {
    window.reloadTimeFrames = Math.round(60 / parseFloat(reloadSpeedSlider.value));
  });

  // Перегенерация города
  regenCityBtn.addEventListener('mousedown', e => {
    if (e.button === 0) {
      citySize = parseInt(citySizeInput.value, 10) || 6;
      maxHeight = 5;
      parallelepipeds.length = 0;
      mines.length = 0;
      const matrix = City.generateCityMatrix(citySize, citySize, maxHeight);
      cityMatrix = matrix;
      City.generateCityBuildingsFromMatrix(matrix, parallelepipeds);
      createInitialMines(matrix, window.maxMines || 0);
    }
  });

  // Сброс позиции НЛО
  resetNloBtn.addEventListener('mousedown', e => {
    if (e.button === 0) {
      nlo.x = 0; nlo.y = 0; nlo.z = 1;
      nlo.pitch = 0; nlo.yaw = 0;
    }
  });

  // Перезапуск игры
  resetGameBtn.addEventListener('mousedown', e => {
    if (e.button === 0) resetGame();
  });

  // Максимальный угол тангажа
  maxPitchInput.addEventListener('input', () => {
    const deg = parseFloat(maxPitchInput.value);
    if (!isNaN(deg)) {
      Vector.clampPitch = (angle) => {
        const limit = deg * Math.PI / 180;
        return Math.max(-limit, Math.min(limit, angle));
      };
    }
  });

  // Время жизни мины
  mineTimeSlider.addEventListener('input', () => {
    window.mineTimerFrames = Math.round(parseFloat(mineTimeSlider.value) * 60);
  });

  // Максимальное количество мин
  maxMinesInput.addEventListener('change', () => {
    let val = parseInt(maxMinesInput.value, 10);
    if (isNaN(val) || val < 0) val = 0;
    if (val > 20) val = 20;
    window.maxMines = val;
  });

  // Переключение проекции
  document.querySelectorAll('input[name="projMode"]').forEach(radio => {
    radio.addEventListener('change', function() {
      if (this.checked) Projection.mode = this.value;
    });
  });
})();