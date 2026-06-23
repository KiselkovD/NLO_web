/**
 * @file renderer.js
 * @brief Отрисовка параллелепипедов, мин и информационной панели.
 */

const Renderer = {
  /** Рисует одну грань параллелепипеда */
  drawFace: function(ctx, pp, face, camera, pitch, yaw) {
    const verts = Geometry.getFaceVertices(pp, face);
    const projected = verts.map(v =>
      Projection.projectToCanvas(v, camera, pitch, yaw, ctx.canvas.width, ctx.canvas.height)
    );
    if (projected.some(p => p === null)) return;

    ctx.beginPath();
    ctx.moveTo(projected[0].x, projected[0].y);
    for (let i = 1; i < projected.length; i++) {
      ctx.lineTo(projected[i].x, projected[i].y);
    }
    ctx.closePath();

    // Цвет в зависимости от ориентации грани
    let fillColor = 'rgba(100, 150, 255, 0.7)'; // X
    if (face.startsWith('y')) fillColor = 'rgba(100, 255, 100, 0.7)'; // Y
    else if (face.startsWith('z')) fillColor = 'rgba(255, 255, 100, 0.7)'; // Z
    ctx.fillStyle = fillColor;
    ctx.fill();

    let strokeColor = 'blue';
    if (face.startsWith('y')) strokeColor = 'green';
    else if (face.startsWith('z')) strokeColor = 'yellow';
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
  },

  /** Рендеринг всех параллелепипедов города */
  renderParallelepipeds: function(ctx, ppArray, camera, pitch, yaw) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    for (const pp of ppArray) {
      if (Geometry.checkCollision(camera, pp)) continue;
      const px = Geometry.posRelation(pp.x1, camera.x, pp.x2);
      const py = Geometry.posRelation(pp.y1, camera.y, pp.y2);
      const pz = Geometry.posRelation(pp.z1, camera.z, pp.z2);
      if (px !== 0) this.drawFace(ctx, pp, px === -1 ? 'x1' : 'x2', camera, pitch, yaw);
      if (py !== 0) this.drawFace(ctx, pp, py === -1 ? 'y1' : 'y2', camera, pitch, yaw);
      if (pz !== 0) this.drawFace(ctx, pp, pz === -1 ? 'z1' : 'z2', camera, pitch, yaw);
    }
  },

  /** Отрисовка мин (маленькие чёрные точки с красной обводкой) */
  renderMines: function(ctx, camera, pitch, yaw) {
    const visualRadius = 0.05;
    for (const mine of mines) {
      if (!mine.active) continue;
      const centerProj = Projection.projectToCanvas(mine, camera, pitch, yaw, ctx.canvas.width, ctx.canvas.height);
      if (!centerProj) continue;
      const pixelRadius = Projection.spherePixelRadius(mine, visualRadius, camera, pitch, yaw);
      if (pixelRadius < 0.1) continue;
      ctx.beginPath();
      ctx.arc(centerProj.x, centerProj.y, pixelRadius, 0, 2 * Math.PI);
      ctx.fillStyle = 'black';
      ctx.fill();
      ctx.strokeStyle = 'red';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  },

  /** Обновление информационной панели */
  updateInfo: function() {
    let minTimer = Infinity;
    for (const mine of mines) {
      if (mine.active && mine.timer < minTimer) minTimer = mine.timer;
    }
    const timeLeft = minTimer === Infinity ? '—' : (minTimer / 60).toFixed(1);
    const mineCount = mines.filter(m => m.active).length;

    infoDiv.innerHTML =
      `Позиция НЛО: 
      x=${nlo.x.toFixed(1).padStart(4, ' ')}, 
      y=${nlo.y.toFixed(1).padStart(4, ' ')}, 
      z=${nlo.z.toFixed(1).padStart(4, ' ')} <br> ` +
      `Поворот: 
      pitch=${(nlo.pitch * 180 / Math.PI).toFixed(1).padStart(4, ' ')}°, 
      yaw=${(nlo.yaw * 180 / Math.PI).toFixed(1).padStart(4, ' ')}° <br> ` +
      `Очки: ${Math.floor(Score.points)}` +
      (Score.gameOver ? " ИГРА ОКОНЧЕНА " : " ") +
      `combo: ${Score.comboMultipliers.length} <br> ` +
      `Мины: ${mineCount}  |  Время до взрыва: ${timeLeft} сек`;
  }
};