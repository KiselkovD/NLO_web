/**
 * @file projection.js
 * @brief Угловая и плоскостная проекции 3D-точек на экран.
 */

const Projection = {
  mode: 'planar',   // 'angular' или 'planar'
  angularScale: 10,
  focalLength: 300,

  /** Угловая проекция: горизонтальный/вертикальный угол → пиксели */
  projectAngular: function(point, camera, pitch, yaw) {
    const angles = Geometry.getAngularCoords(point, camera, pitch, yaw);
    if (!angles) return null;
    return {
      x: angles.x * this.angularScale,
      y: -angles.y * this.angularScale
    };
  },

  /** Плоскостная проекция: перспективное деление с фокусным расстоянием */
  projectPlanar: function(point, camera, pitch, yaw) {
    let V = Vector.vecSub(point, camera);
    V = Vector.rotateZ(V, -yaw);
    V = Vector.rotateX(V, -pitch);
    if (V.y <= 0) return null;
    const screenX = (V.x / V.y) * this.focalLength;
    const screenY = (V.z / V.y) * this.focalLength;
    return { x: screenX, y: -screenY };
  },

  /** Главный метод – выбор режима */
  projectPoint: function(point, camera, pitch, yaw) {
    if (this.mode === 'angular') return this.projectAngular(point, camera, pitch, yaw);
    else return this.projectPlanar(point, camera, pitch, yaw);
  },

  /** Проекция с центрированием на холсте */
  projectToCanvas: function(point, camera, pitch, yaw, canvasWidth, canvasHeight) {
    const proj = this.projectPoint(point, camera, pitch, yaw);
    if (!proj) return null;
    return {
      x: proj.x + canvasWidth / 2,
      y: proj.y + canvasHeight / 2
    };
  },

  /** Вычисление радиуса сферы в пикселях */
  spherePixelRadius: function(center, radius, camera, pitch, yaw) {
    const angles = Geometry.getAngularCoords(center, camera, pitch, yaw);
    if (!angles) return 0;
    const dist = angles.depth;
    if (dist < 0.001) return 0;
    if (this.mode === 'angular') {
      const angularRad = radius / dist;
      const angularDeg = angularRad * 180 / Math.PI;
      return angularDeg * this.angularScale;
    } else {
      return (radius / dist) * this.focalLength;
    }
  }
};