"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bribeUnitCriteria = exports.bribableOf = exports.canIncite = exports.hasNoEmbassy = exports.canSteal = exports.diplomat = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const canGainCity_1 = require("@civ-clone/core-city/lib/canGainCity");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const DiplomaticMissions_1 = require("@civ-clone/base-unit-trait-diplomatic-missions/DiplomaticMissions");
const HasEmbassy_1 = require("@civ-clone/base-diplomacy/Rules/HasEmbassy");
const embassy_1 = require("@civ-clone/base-diplomacy/lib/embassy");
const bribeModule = require("@civ-clone/base-unit-action-bribe-unit/BribeUnit");
/**
 * A diplomatic mission's actions on a rival's city: next to it, with moves left, and not from the sea. Units in the city
 * don't matter: the unit never enters it.
 */
const diplomat = ({ cityRegistry, }) => {
    const diplomatCity = (unit, to, from = unit.tile()) => {
        const city = cityRegistry.getByTile(to);
        return unit.hasTrait(DiplomaticMissions_1.default) &&
            from.isLand() &&
            city !== null &&
            city.player() !== unit.player()
            ? city
            : null;
    };
    return {
        diplomatCity,
        diplomatCriteria: [
            Action_1.isNeighbouringTile,
            Action_1.hasMovesLeft,
            new Criterion_1.default((unit, to, from = unit.tile()) => diplomatCity(unit, to, from) !== null),
        ],
    };
};
exports.diplomat = diplomat;
// Stealing from the city on `to`, as the ruleset's `canStealFrom` allows. List it after `diplomatCriteria`.
const canSteal = ({ cityRegistry }, canStealFrom) => new Criterion_1.default((unit, to) => canStealFrom(unit, cityRegistry.getByTile(to)));
exports.canSteal = canSteal;
// The unit's player has no embassy of its own with the owner of the city on `to` yet (base-diplomacy's
//  `hasOwnEmbassy`: an `Embassy`), nor, with `ruleRegistry` given, one a `HasEmbassy` rule answers yes to. One a wonder
//  gives for a while (a `TemporaryEmbassy`) doesn't count: an embassy of its own outlasts it
//  (civ-clone/web-renderer#2050). List it after `diplomatCriteria`.
const hasNoEmbassy = ({ cityRegistry, interactionRegistry, ruleRegistry, }) => new Criterion_1.default((unit, to) => {
    const player = unit.player(), other = cityRegistry.getByTile(to).player();
    return (!(0, embassy_1.hasOwnEmbassy)({ interactionRegistry }, player, other) &&
        !(ruleRegistry !== undefined &&
            ruleRegistry
                .process(HasEmbassy_1.default, player, other)
                .some((answer) => answer)));
});
exports.hasNoEmbassy = hasNoEmbassy;
// The city on `to` can be incited to revolt: it isn't a capital. List it after `diplomatCriteria`.
const canIncite = ({ cityRegistry, ruleRegistry, }, isCapital) => new Criterion_1.default((unit, to) => {
    const city = cityRegistry.getByTile(to);
    return !isCapital(city) && (0, canGainCity_1.default)(city, unit.player(), ruleRegistry);
});
exports.canIncite = canIncite;
/**
 * Whether a unit can be bribed, as base-unit-action-bribe-unit's `bribe` module (its `BribeUnit` module, which every
 * release has) says: its `isBribable`, or else not its `Unbribable` trait. A release with neither (0.1.0) has every
 * unit bribable. Read from the module's namespace, so this package loads whichever release a game has.
 */
const bribableOf = (bribe = bribeModule) => {
    const { isBribable, Unbribable } = bribe;
    if (typeof isBribable === 'function') {
        return isBribable;
    }
    if (typeof Unbribable === 'function') {
        return (unit) => !unit.hasTrait(Unbribable);
    }
    return () => true;
};
exports.bribableOf = bribableOf;
const isBribable = (0, exports.bribableOf)();
/**
 * The criteria for bribing a unit, in order: a neighbouring tile, moves left, `DiplomaticMissions`, not from the sea, no
 * city on `to`, and exactly one unit there, a foreign one that can be bribed (`isBribable`: not `Unbribable`). No peace
 * check: add one after these.
 */
const bribeUnitCriteria = ({ cityRegistry, unitRegistry, }) => [
    Action_1.isNeighbouringTile,
    Action_1.hasMovesLeft,
    new Criterion_1.default((unit) => unit.hasTrait(DiplomaticMissions_1.default)),
    new Criterion_1.default((unit, to, from = unit.tile()) => from.isLand()),
    new Criterion_1.default((unit, to) => cityRegistry.getByTile(to) === null),
    new Criterion_1.default((unit, to) => {
        const units = unitRegistry.getByTile(to);
        return (units.length === 1 &&
            units[0].player() !== unit.player() &&
            isBribable(units[0]));
    }),
];
exports.bribeUnitCriteria = bribeUnitCriteria;
exports.default = exports.diplomat;
//# sourceMappingURL=diplomat.js.map