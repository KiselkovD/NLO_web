// vector.js - функции для работы с векторами и углами
const Vector = {
  // Вычитание векторов p2 - p1
  vecSub: function(p2, p1) {
    return {x: p2.x - p1.x, y: p2.y - p1.y, z: p2.z - p1.z};
  },
  // Сложение векторов
  vecAdd: function(p1, p2) {
    return {x: p1.x + p2.x, y: p1.y + p2.y, z: p1.z + p2.z};
  },
  // Масштабирование вектора на s
  vecScale: function(v, s) {
    return {x: v.x*s, y: v.y*s, z: v.z*s};
  },
  // Скалярное произведение (dot)
  dot: function(v1, v2) {
    return v1.x*v2.x + v1.y*v2.y + v1.z*v2.z;
  },
  // Векторное произведение (cross)
  cross: function(v1, v2) {
    return {
      x: v1.y*v2.z - v1.z*v2.y,
      y: v1.z*v2.x - v1.x*v2.z,
      z: v1.x*v2.y - v1.y*v2.x
    };
  },
  // Длина вектора
  length: function(v) {
    return Math.sqrt(this.dot(v, v));
  },
  // Ограничение угла pitch в диапазоне [-45°, 45°]
  clampPitch: function(angle) {
    const limit = 45 * Math.PI / 180;
    if (angle > limit) return limit;
    if (angle < -limit) return -limit;
    return angle;
  },
  // Нормализация угла yaw в диапазон [-π, π]
  normalizeYaw: function(angle) {
    if (angle > Math.PI) return angle - 2 * Math.PI;
    if (angle < -Math.PI) return angle + 2 * Math.PI;
    return angle;
  },
  // Вращение точки p вокруг оси X на угол angle
  rotateX: function(p, angle) {
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    return {
      x: p.x,
      y: p.y*cosA - p.z*sinA,
      z: p.y*sinA + p.z*cosA
    };
  },
  // Вращение точки p вокруг оси Z на угол angle
  rotateZ: function(p, angle) {
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    return {
      x: p.x*cosA - p.y*sinA,
      y: p.x*sinA + p.y*cosA,
      z: p.z
    };
  }
};
