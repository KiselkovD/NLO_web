/**
 * @file geometry.js
 * @brief Геометрические утилиты для работы с параллелепипедами, коллизиями и угловыми координатами.
 * @details Содержит функции для проверки позиционных отношений, коллизий точек с параллелепипедами,
 *          получения вершин граней, вычисления расстояний и преобразования в угловые координаты
 *          относительно камеры.
 * @note Использует глобальный объект Vector для векторных операций.
 */

const Geometry = {
  /** Определяет позиционное отношение точки b относительно интервала [a, c]. */
  posRelation: function(a, b, c) {
    if (b < a) return -1;
    else if (a < b && b < c) return 0;
    else if (c < b) return 1;
    return 0;
  },

  /**
   * @brief Проверяет, находится ли точка камеры внутри параллелепипеда.
   * @param cam Точка (объект с x, y, z).
   * @param pp Параллелепипед {x1,x2, y1,y2, z1,z2}.
   * @return true, если точка внутри или на границе, иначе false.
   * @details Использует posRelation() по каждой оси.
   */
  checkCollision: function(cam, pp) {
    const px = this.posRelation(pp.x1, cam.x, pp.x2);
    const py = this.posRelation(pp.y1, cam.y, pp.y2);
    const pz = this.posRelation(pp.z1, cam.z, pp.z2);
    return (px === 0 && py === 0 && pz === 0);
  },

  /**
   * @brief Возвращает вершины указанной грани параллелепипеда.
   * @param pp Параллелепипед.
   * @param face Имя грани: 'x1', 'x2', 'y1', 'y2', 'z1', 'z2'.
   * @return Массив из 4 точек {x,y,z} в порядке обхода.
   */
  getFaceVertices: function(pp, face) {
    const v = [
      {x: pp.x1, y: pp.y1, z: pp.z1},
      {x: pp.x1, y: pp.y1, z: pp.z2},
      {x: pp.x1, y: pp.y2, z: pp.z1},
      {x: pp.x1, y: pp.y2, z: pp.z2},
      {x: pp.x2, y: pp.y1, z: pp.z1},
      {x: pp.x2, y: pp.y1, z: pp.z2},
      {x: pp.x2, y: pp.y2, z: pp.z1},
      {x: pp.x2, y: pp.y2, z: pp.z2}
    ];
    switch(face) {
      case 'x1': return [v[0], v[1], v[3], v[2]];
      case 'x2': return [v[4], v[5], v[7], v[6]];
      case 'y1': return [v[0], v[4], v[5], v[1]];
      case 'y2': return [v[2], v[6], v[7], v[3]];
      case 'z1': return [v[0], v[4], v[6], v[2]];
      case 'z2': return [v[1], v[5], v[7], v[3]];
    }
  },

  /**
   * Вычисляет евклидово расстояние между двумя 3D точками. */
  distance3D: function(p1, p2) {
    return Math.sqrt(
      (p1.x - p2.x)**2 +
      (p1.y - p2.y)**2 +
      (p1.z - p2.z)**2
    );
  },

  /**
   * @brief Вычисляет угловые координаты точки относительно камеры.
   * @param point Точка в мировых координатах {x,y,z}.
   * @param camera Позиция камеры {x,y,z}.
   * @param pitch Угол тангажа камеры (радианы).
   * @param yaw Угол рысканья камеры (радианы).
   * @return Объект { x: градусы по горизонтали, y: градусы по вертикали, depth: расстояние }
   *         или null, если точка позади камеры (после преобразования V.y <= 0).
   * @details Преобразует вектор из мировой системы в локальную систему камеры (обратные повороты),
   *          затем вычисляет горизонтальный и вертикальный углы через atan2.
   */
  getAngularCoords: function(point, camera, pitch, yaw) {
    let V = Vector.vecSub(point, camera);
    // Поворачиваем вектор в локальную систему камеры
    V = Vector.rotateZ(V, -yaw);
    V = Vector.rotateX(V, -pitch);
    if (V.y <= 0) return null; // точка позади камеры
    const deltaAz = Math.atan2(V.x, V.y);
    const deltaEl = Math.atan2(V.z, V.y);
    return {
      x: deltaAz * 180 / Math.PI,
      y: deltaEl * 180 / Math.PI,
      depth: Vector.length(V)
    };
  }
};