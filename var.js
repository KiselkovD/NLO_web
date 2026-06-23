/**
 * @file var.js
 * @brief Глобальные переменные и DOM-ссылки.
 */

/** Массив параллелепипедов города */
var parallelepipeds = [];
/** Массив мин (объекты с x,y,z,radius,timer,active) */
var mines = [];
/** Матрица высот города (для поиска свободных ячеек) */
var cityMatrix = [];

/** Объект НЛО (позиция и повороты) */
var nlo = {
  x: 0, y: 0, z: 1,
  pitch: 0, yaw: 0
};

/** DOM-элементы */
var infoDiv = document.getElementById('info');
var canvas = document.getElementById('canvas');
var ctx = canvas.getContext('2d');