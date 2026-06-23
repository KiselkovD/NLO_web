/**
 * @file city.js
 * @brief Генерация города, матрицы высот, зданий и мин.
 * @details Содержит утилиты для создания процедурного города:
 *          - Генерация матрицы высот с удалением соседних зданий.
 *          - Построение параллелепипедов (зданий) по матрице.
 *          - Поиск свободных ячеек и спавн мин.
 * @note Использует глобальную переменную window.mineTimerFrames (время жизни мины в кадрах).
 */

const City = {
  /** Возвращает случайное целое число от 0 до max включительно. */
  getRandomIntInclusive: function(max) {
    return Math.floor(Math.random() * (max + 1));
  },

  /**
   * @brief Генерирует матрицу высот для города.
   * @param rows Количество строк.
   * @param cols Количество столбцов.
   * @param maxHeight Максимальная высота здания.
   * @return Двумерная матрица (rows x cols), где 0 — пустое место, >0 — высота здания.
   * @details Каждая ячейка заполняется случайным числом от 0 до maxHeight,
   *          после чего вызывается clearAdjacentBuildings() для удаления соседних зданий.
   */
  generateCityMatrix: function(rows, cols, maxHeight) {
    const matrix = [];
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        row.push(this.getRandomIntInclusive(maxHeight) * this.getRandomIntInclusive(1));
      }
      matrix.push(row);
    }
    return this.clearAdjacentBuildings(matrix);
  },

  /**
   * @brief Удаляет соседние здания по 8 направлениям, оставляя только изолированные.
   * @param matrix Исходная матрица высот.
   * @return Матрица с обнулёнными соседними ячейками.
   * @details Итеративно удаляет одно из двух соседних зданий с вероятностью 50%,
   *          пока все соседние пары не будут разрешены. Также гарантирует,
   *          что центральные 4 клетки (стартовая площадка) останутся пустыми.
   */
  clearAdjacentBuildings: function(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    let changed;
    // Убираем здания со стартовой площадки (4 центральные клетки)
    matrix[rows/2-1][cols/2-1] = 0;
    matrix[rows/2-1][cols/2  ] = 0;
    matrix[rows/2  ][cols/2-1] = 0;
    matrix[rows/2  ][cols/2  ] = 0;

    do {
      changed = false;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (matrix[r][c] > 0) {
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const nr = r + dr;
                const nc = c + dc;
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                  if (matrix[nr][nc] > 0) {
                    if (Math.random() < 0.5) {
                      if (matrix[nr][nc] !== 0) {
                        matrix[nr][nc] = 0;
                        changed = true;
                      }
                    } else {
                      if (matrix[r][c] !== 0) {
                        matrix[r][c] = 0;
                        changed = true;
                      }
                    }
                    if (changed) break;
                  }
                }
              }
              if (changed) break;
            }
          }
          if (changed) break;
        }
        if (changed) break;
      }
    } while (changed);
    return matrix;
  },

  /**
   * @brief Строит параллелепипеды (здания) по матрице и добавляет их в массив.
   * @param matrix Матрица высот (rows x cols).
   * @param parallelepipeds Массив для добавления объектов зданий.
   * @details Также добавляет платформу (землю) как один большой параллелепипед.
   *          Каждое здание – это параллелепипед с размерами 1x1x(height).
   */
  generateCityBuildingsFromMatrix: function(matrix, parallelepipeds) {
    const rows = matrix.length;
    const cols = matrix[0].length;

    // Платформа (земля)
    parallelepipeds.push({
      x1: -cols/2, x2: cols/2,
      y1: -rows/2, y2: rows/2,
      z1: -1, z2: 0
    });

    const cellSize = 1;
    const baseZ1 = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const height = matrix[r][c];
        if (height > 0) {
          const x1 = -cols/2 + c * cellSize;
          const x2 = x1 + cellSize;
          const y1 = -rows/2 + r * cellSize;
          const y2 = y1 + cellSize;
          parallelepipeds.push({
            x1: x1, x2: x2,
            y1: y1, y2: y2,
            z1: baseZ1,
            z2: baseZ1 + height
          });
        }
      }
    }
  },

  /**
   * @brief Возвращает координаты центров свободных ячеек (без зданий и без мин).
   * @param matrix Матрица высот.
   * @param mines Массив существующих мин (для исключения занятых ячеек).
   * @return Массив объектов {x, y} с координатами центров свободных клеток.
   * @details Свободной считается ячейка, где matrix[r][c] === 0 и нет мины с такими координатами.
   */
  getFreeCells: function(matrix, mines) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const free = [];
    const mineSet = new Set(mines.map(m => `${m.x},${m.y}`));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (matrix[r][c] === 0) {
          const cx = -cols/2 + c + 0.5;
          const cy = -rows/2 + r + 0.5;
          const key = `${cx},${cy}`;
          if (!mineSet.has(key)) {
            free.push({x: cx, y: cy});
          }
        }
      }
    }
    return free;
  },

  /**
   * @brief Создаёт мину в случайной свободной ячейке.
   * @param matrix Матрица высот.
   * @param mines Массив существующих мин (используется для поиска свободных мест).
   * @return Объект мины {x, y, z:0, radius:0.5, timer, active:true} или null, если свободных ячеек нет.
   * @details Время жизни мины (timer) берётся из window.mineTimerFrames (по умолчанию 60*60 кадров).
   */
  spawnMine: function(matrix, mines) {
    const free = this.getFreeCells(matrix, mines);
    if (free.length === 0) return null;
    const idx = Math.floor(Math.random() * free.length);
    const cell = free[idx];
    const timerMax = window.mineTimerFrames || 60 * 60;
    return {
      x: cell.x,
      y: cell.y,
      z: 0,
      radius: 0.5,
      timer: timerMax,
      active: true
    };
  }
};