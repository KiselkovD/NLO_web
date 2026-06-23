/**
 * @file controls.js
 * @brief Обработка ввода с клавиатуры, мыши и колёсика.
 * @details Управляет перемещением и поворотами НЛО, стрельбой и перезапуском игры.
 * @note Использует глобальные объекты: nlo, Projectiles, Score, resetGame().
 */

const Controls = {
  /** Состояние клавиш */
  keys: {
    w:false, a:false, s:false, d:false, q:false, e:false,
    Shift:false, Space:false,
    ц:false, ф:false, ы:false, в:false, й:false, у:false, о:false, л:false
  },
  /** Флаг зажатой левой кнопки мыши. */
  mouseDown: false,
  /** Счётчик кадров после последнего выстрела (для перезарядки). */
  reloadCounter: 0,

  /**
   * @brief Инициализация обработчиков событий.
   * @details Подписывается на keydown/keyup (движение, повороты, спавн метеора),
   *          wheel (наклон камеры), mousedown/mouseup на canvas (стрельба/перезапуск).
   * @note При клике в состоянии Game Over вызывает глобальную функцию resetGame().
   */
  setup() {
    window.addEventListener('keydown', e => {
      const key = e.code;
      if(key === "ShiftLeft" || key === "ShiftRight") this.keys.Shift = true;
      else if(key === "Space") this.keys.Space = true;
      else {
        if(key === "KeyW") this.keys.w=true;
        else if(key === "KeyA") this.keys.a=true;
        else if(key === "KeyS") this.keys.s=true;
        else if(key === "KeyD") this.keys.d=true;
        else if(key === "KeyQ") this.keys.q=true;
        else if(key === "KeyE") this.keys.e=true;
        else if(key === "KeyЦ") this.keys.ц=true;
      }
    });
    window.addEventListener('keyup', e => {
      const key = e.code;
      if(key === "ShiftLeft" || key === "ShiftRight") this.keys.Shift = false;
      else if(key === "Space") this.keys.Space = false;
      else {
        if(key === "KeyW") this.keys.w=false;
        else if(key === "KeyA") this.keys.a=false;
        else if(key === "KeyS") this.keys.s=false;
        else if(key === "KeyD") this.keys.d=false;
        else if(key === "KeyQ") this.keys.q=false;
        else if(key === "KeyE") this.keys.e=false;
        else if(key === "KeyЦ") this.keys.ц=false;
      }
    });
    window.addEventListener('wheel', e => {
      const delta = e.deltaY || e.detail || e.wheelDelta;
      const step = 0.05;
      if(delta < 0) nlo.pitch = Vector.clampPitch(nlo.pitch + step);
      if(delta > 0) nlo.pitch = Vector.clampPitch(nlo.pitch - step);
    });
    window.addEventListener('keydown', e => {
      if(e.key === 'r' || e.key === 'R' || e.key === 'К' || e.key === 'к') {
        Projectiles.spawnMeteor();
      }
    });

    // === ОБРАБОТЧИК КЛИКА ПО CANVAS ===
    canvas.addEventListener('mousedown', e => {
      if(e.button === 0) {
        // Если игра окончена – перезапуск
        if (Score.gameOver) {
          resetGame(); // глобальная функция из main.js
          return;
        }
        this.mouseDown = true;
      }
    });
    canvas.addEventListener('mouseup', e => {
      if(e.button === 0) {
        this.mouseDown = false;
      }
    });
  },

  /**
   * @brief Обновление состояния НЛО на основе зажатых клавиш и мыши.
   * @param nlo Объект НЛО (позиция и углы), который будет изменён.
   * @details Обрабатывает:
   *          - Shift/Space – движение вниз/вверх по Z.
   *          - A/D (или русские Ф/В) – поворот по рысканью (yaw).
   *          - W/S (или Ц/Ы) – движение вперёд/назад в плоскости XY.
   *          - ЛКМ – выстрел с учётом перезарядки (window.reloadTimeFrames).
   * @note Перезарядка измеряется в кадрах, вызывается Projectiles.spawnProjectile().
   */
  update(nlo) {
    if(this.keys.Shift) nlo.z -= 0.1;
    if(this.keys.Space) nlo.z += 0.1;
    if(this.keys.a || this.keys.ф) nlo.yaw += 0.03;
    if(this.keys.d || this.keys.в) nlo.yaw -= 0.03;
    nlo.yaw = Vector.normalizeYaw(nlo.yaw);
    const speed = 0.1;
    if(this.keys.w || this.keys.ц) {
      nlo.x += Math.cos(nlo.yaw + Math.PI/2) * speed;
      nlo.y += Math.sin(nlo.yaw + Math.PI/2) * speed;
    }
    if(this.keys.s || this.keys.ы) {
      nlo.x -= Math.cos(nlo.yaw + Math.PI/2) * speed;
      nlo.y -= Math.sin(nlo.yaw + Math.PI/2) * speed;
    }

    this.reloadCounter++;
    if(this.mouseDown && this.reloadCounter >= window.reloadTimeFrames) {
      Projectiles.spawnProjectile(nlo);
      Score.addShotPenalty();
      this.reloadCounter = 0;
    }
  }
};