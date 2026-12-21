"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NoHomeCity = void 0;
const UnitTrait_1 = require("@civ-clone/core-unit/UnitTrait");
/**
 * A unit type with this trait never has a home city: `setHomeCityCriteria` never offers it the order to set one, so no
 *  city supports it, and losing a city never costs it.
 */
class NoHomeCity extends UnitTrait_1.default {
}
exports.NoHomeCity = NoHomeCity;
exports.default = NoHomeCity;
//# sourceMappingURL=NoHomeCity.js.map