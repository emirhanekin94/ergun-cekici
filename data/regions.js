'use strict';

const anadolu1 = require('./regions_anadolu_1');
const anadolu2 = require('./regions_anadolu_2');
const anadolu3 = require('./regions_anadolu_3');
const anadolu4 = require('./regions_anadolu_4');
const avrupa1 = require('./regions_avrupa_1');
const avrupa2 = require('./regions_avrupa_2');
const avrupa3 = require('./regions_avrupa_3');
const otoyol = require('./regions_otoyol');

module.exports = [
  ...anadolu1,
  ...anadolu2,
  ...anadolu3,
  ...anadolu4,
  ...avrupa1,
  ...avrupa2,
  ...avrupa3,
  ...otoyol
];
