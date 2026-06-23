/**
 * @file projectiles.js
 * @brief Метеоры, снаряды, их движение, столкновения и отрисовка.
 */

const Projectiles = {
  meteors: [],
  projectiles: [],

  /** Отрисовка одной сферы через проекцию */
  drawSphere: function(ctx, obj, camera, pitch, yaw, color) {
    const centerProj = Projection.projectToCanvas(obj, camera, pitch, yaw, ctx.canvas.width, ctx.canvas.height);
    if (!centerProj) return;
    const pixelRadius = Projection.spherePixelRadius(obj, obj.radius, camera, pitch, yaw);
    if (pixelRadius < 0.1) return;
    ctx.beginPath();
    ctx.arc(centerProj.x, centerProj.y, pixelRadius, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  },

  /** Отрисовка всех снарядов (фиолетовые) и метеоров (красные) */
  renderSpheres: function(ctx, camera, pitch, yaw) {
    this.meteors.forEach(m => this.drawSphere(ctx, m, camera, pitch, yaw, 'red'));
    this.projectiles.forEach(p => this.drawSphere(ctx, p, camera, pitch, yaw, 'purple'));
  },

  /**
   * @brief Обновление позиций и обработка всех коллизий.
   * @param deltaTime Множитель скорости (по умолчанию 1).
   * @details Перемещает все объекты, обрабатывает столкновения метеор-снаряд,
   *          столкновения снарядов с окружением, удаляет устаревшие снаряды.
   */
  updatePositions: function(deltaTime = 1) {
    const move = (obj) => {
      obj.x += obj.velocity.x * deltaTime;
      obj.y += obj.velocity.y * deltaTime;
      obj.z += obj.velocity.z * deltaTime;
      if (obj.age !== undefined) obj.age += 1;
    };
    this.meteors.forEach(move);
    this.projectiles.forEach(move);

    this.handleCollisions();
    this.handleProjectileEnvironmentCollisions();

    // Падение метеоров на землю – Game Over
    for (let meteor of this.meteors) {
      if (meteor.z <= 0.5) {
        Score.setGameOver();
        this.meteors = [];
        this.projectiles = [];
        break;
      }
    }
    // Удаляем старые снаряды (age > 300) и улетевшие под землю
    this.projectiles = this.projectiles.filter(p => p.age === undefined || (p.age <= 300 && p.z > -10));
  },

  /** Столкновения снарядов с метеорами */
  handleCollisions: function() {
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const meteor = this.meteors[i];
      for (let j = this.projectiles.length - 1; j >= 0; j--) {
        const proj = this.projectiles[j];
        const dist = Geometry.distance3D(meteor, proj);
        if (dist < meteor.radius) {
          this.meteors.splice(i, 1);
          this.projectiles.splice(j, 1);
          Score.addMeteorHit();
          break;
        }
      }
    }
  },

  /**
   * @brief Столкновения снарядов со зданиями и минами.
   * @details Снаряды удаляются при попадании в здание (кроме платформы).
   *          При попадании в мину – она обезвреживается, создаются новые мины.
   */
  handleProjectileEnvironmentCollisions: function() {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      let removed = false;

      // Столкновение со зданиями (исключая платформу)
      for (let pp of parallelepipeds) {
        if (pp.z1 === -1 && pp.z2 === 0) continue; // пропускаем землю
        if (Geometry.checkCollision(proj, pp)) {
          this.projectiles.splice(i, 1);
          removed = true;
          break;
        }
      }
      if (removed) continue;

      // Обезвреживание мин – расстояние до центра мины < сумма радиусов (0.1+0.5)
      for (let j = mines.length - 1; j >= 0; j--) {
        const mine = mines[j];
        if (!mine.active) continue;
        const dist = Geometry.distance3D(proj, mine);
        if (dist < (proj.radius + mine.radius)) {
          mines.splice(j, 1);
          Score.addMineDefused();
          // Создаём 1–2 новые мины (до лимита)
          const newMinesCount = Math.random() < 0.5 ? 1 : 2;
          for (let k = 0; k < newMinesCount; k++) {
            if (mines.length >= window.maxMines) break;
            const newMine = City.spawnMine(cityMatrix, mines);
            if (newMine) mines.push(newMine);
          }
          this.projectiles.splice(i, 1);
          removed = true;
          break;
        }
      }
    }
  },

  /** Создание метеора со случайными координатами и скоростью */
  spawnMeteor: function() {
    const randRange = (min, max) => Math.random() * (max - min) + min;
    let pos = {
      x: randRange(-30, 30),
      y: randRange(-30, 30),
      z: 60
    };
    let target = {
      x: (Math.random() * 8) - 4,
      y: (Math.random() * 8) - 4,
      z: (Math.random() * 8) - 4
    };
    let velocityVec = {
      x: target.x - pos.x,
      y: target.y - pos.y,
      z: target.z - pos.z
    };
    let length = Math.sqrt(velocityVec.x * velocityVec.x + velocityVec.y * velocityVec.y + velocityVec.z * velocityVec.z);
    velocityVec.x /= length;
    velocityVec.y /= length;
    velocityVec.z /= length;
    const speed = 1;
    velocityVec.x *= speed;
    velocityVec.y *= speed;
    velocityVec.z *= speed;
    const radius = randRange(0.5, 2);
    this.meteors.push({...pos, radius, velocity: velocityVec});
  },

  /** Выстрел снаряда из позиции НЛО в направлении взгляда */
  spawnProjectile: function(nlo) {
    let pos = {x: nlo.x, y: nlo.y, z: nlo.z};
    let baseVector = {x: 0, y: 1, z: 0};
    let rotatedPitch = Vector.rotateX(baseVector, nlo.pitch);
    let rotatedYaw = Vector.rotateZ(rotatedPitch, nlo.yaw);
    let length = Math.sqrt(rotatedYaw.x * rotatedYaw.x + rotatedYaw.y * rotatedYaw.y + rotatedYaw.z * rotatedYaw.z);
    rotatedYaw.x /= length;
    rotatedYaw.y /= length;
    rotatedYaw.z /= length;
    const speed = 2;
    rotatedYaw.x *= speed;
    rotatedYaw.y *= speed;
    rotatedYaw.z *= speed;
    this.projectiles.push({...pos, radius: 0.1, velocity: rotatedYaw, age: 0});
  }
};