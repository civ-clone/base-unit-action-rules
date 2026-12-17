"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stepOf = void 0;
/**
 * The ordinary step `action` takes its unit: the one a `SneakMove` stands for (library-unit's `step`), or `action`
 * itself. What follows a step (a ship taking its cargo, a unit leaving a ship) follows one that breaks a treaty too.
 */
const stepOf = (action) => { var _a, _b, _c; return (_c = (_b = (_a = action).step) === null || _b === void 0 ? void 0 : _b.call(_a)) !== null && _c !== void 0 ? _c : action; };
exports.stepOf = stepOf;
exports.default = exports.stepOf;
//# sourceMappingURL=stepOf.js.map