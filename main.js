/**
 * @file main.js
 * @brief Главный модуль игры: инициализация, игровой цикл, управление состоянием.
 * @details Содержит глобальные настройки города, функции регенерации и перезапуска,
 *          основной цикл (loop) с рендерингом и обновлением логики.
 * @note Использует все остальные модули: Controls, City, Projectiles, Score, Renderer.
 *       Глобальная функция resetGame() доступна из Controls (для перезапуска по клику).
 */
Controls.setup();

/** Размер города (количество ячеек по стороне). */
let citySize = 6;

/** Максимальная высота зданий. */
let maxHeight = 5;

/** Скорость снарядов (множитель). */
let projectileSpeed = 1;

/**
 * @brief Создаёт начальное количество мин с учётом ограничения максимума.
 * @param matrix Матрица высот города.
 * @param maxCount Максимальное количество мин (из настроек).
 * @details Создаёт не более 3 мин за раз, чтобы не перегружать генерацию.
 *          Каждая мина размещается в случайной свободной ячейке.
 */
function createInitialMines(matrix, maxCount) {
  const count = Math.min(maxCount, 3);
  for (let i = 0; i < count; i++) {
    const mine = City.spawnMine(matrix, mines);
    if (mine) mines.push(mine);
    else break;
  }
}

/**
 * @brief Полная перегенерация города (здания + начальные мины).
 * @details Очищает массивы parallelepipeds и mines, создаёт новую матрицу,
 *          строит здания и размещает мины согласно настройке maxMines.
 * @see City.generateCityMatrix
 * @see City.generateCityBuildingsFromMatrix
 */
function regenerateCity() {
  parallelepipeds.length = 0;
  mines.length = 0;
  const matrix = City.generateCityMatrix(citySize, citySize, maxHeight);
  cityMatrix = matrix;
  City.generateCityBuildingsFromMatrix(matrix, parallelepipeds);
  createInitialMines(matrix, window.maxMines || 0);
}
regenerateCity();

/**
 * @brief Перезапуск игры без перегенерации города.
 * @details Сбрасывает позицию НЛО, очки, комбо, удаляет все снаряды и метеоры,
 *          очищает мины и создаёт новые (с учётом максимума).
 * @note Вызывается из Controls (по клику на canvas при Game Over) и из меню (кнопка).
 * @global window.resetGame – функция доступна глобально.
 */
function resetGame() {
  nlo.x = 0;
  nlo.y = 0;
  nlo.z = 1;
  nlo.pitch = 0;
  nlo.yaw = 0;

  Score.reset();
  Projectiles.meteors = [];
  Projectiles.projectiles = [];

  mines.length = 0;
  createInitialMines(cityMatrix, window.maxMines || 0);

  console.log("Игра перезапущена");
}
window.resetGame = resetGame;

/**
 * @brief Проверяет столкновения НЛО с метеорами и зданиями.
 * @param camera Позиция камеры (объект NLO).
 * @details При обнаружении столкновения вызывает Score.setGameOver().
 */
function checkCollisionsWithNLO(camera) {
  for (let meteor of Projectiles.meteors) {
    const dist = Geometry.distance3D(camera, meteor);
    if (dist < meteor.radius + 1) {
      Score.setGameOver();
    }
  }
  for (let pp of parallelepipeds) {
    if (Geometry.checkCollision(camera, pp)) {
      Score.setGameOver();
      break;
    }
  }
}

/**
 * @brief Основной игровой цикл (60 FPS).
 * @details Каждый кадр:
 *          1. Обновляет управление (Controls.update).
 *          2. Если Game Over – заливает экран красным и выходит.
 *          3. Обновляет таймеры мин (если есть активные).
 *          4. Рендерит город, мины, снаряды и метеоры.
 *          5. Обновляет позиции снарядов/метеоров.
 *          6. Начисляет штрафы за время, обновляет комбо.
 *          7. Проверяет столкновения НЛО.
 *          8. Обновляет информационную панель.
 *          Цикл продолжается с задержкой 16 мс (~60 FPS) через requestAnimationFrame.
 */
function loop() {
  Controls.update(nlo);

  if (Score.gameOver) {
    ctx.fillStyle = 'red';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    Renderer.updateInfo();
    setTimeout(() => requestAnimationFrame(loop), 16);
    return;
  }

  // Обновление таймеров только если есть активные мины
  for (let mine of mines) {
    if (mine.active) {
      mine.timer -= 1;
      if (mine.timer <= 0) {
        Score.setGameOver();
        break;
      }
    }
  }

  Renderer.renderParallelepipeds(ctx, parallelepipeds, nlo, nlo.pitch, nlo.yaw);
  Renderer.renderMines(ctx, nlo, nlo.pitch, nlo.yaw);

  Projectiles.updatePositions(projectileSpeed * 0.05);
  Score.addTimePenalty();
  Score.updateCombo();
  Projectiles.renderSpheres(ctx, nlo, nlo.pitch, nlo.yaw);
  checkCollisionsWithNLO(nlo);
  Renderer.updateInfo();

  setTimeout(() => requestAnimationFrame(loop), 16);
}

/** Запуск игрового цикла после загрузки страницы. */
loop();