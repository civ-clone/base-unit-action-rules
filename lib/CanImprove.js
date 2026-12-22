"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.canImproveCriterion = exports.canImprove = exports.CanImprove = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * Whether `Improvement` may be built on `tile` for `player` (`[tile, Improvement, player]`, as `Available` rules are
 * given them). `Available` rules can only allow, as any one of them passing is enough; these can only refuse. One of
 * these rules whose criteria match answering `false` keeps the improvement off the tile; any other answer refuses
 * nothing, and with none registered any improvement an `Available` rule allows may be built.
 *
 * A ruleset doesn't need one. It's for a tile an add-on keeps as it is, whatever the ruleset allows, such as a great
 * person's tile improvement that has taken the place of the farming and mining there:
 * `new CanImprove(new Criterion(onGreatImprovement), new Criterion(isFarmingOrMining), new Effect(() => false))`.
 * Workers' terrain jobs ask it (`terrainJob`), so a worker working of its own accord, which chooses from the actions
 * it is offered, leaves such a tile alone too.
 *
 * Register `CanImprove` itself, not a subclass: registering a subclass's rule doesn't clear the registry's cached list
 * of `CanImprove` rules, so once that list has been asked for, the subclass's rule would never be.
 */
class CanImprove extends Rule_1.default {
}
exports.CanImprove = CanImprove;
exports.default = CanImprove;
/**
 * Whether no `CanImprove` rule whose criteria match refuses `Improvement` on `tile` for `player` (answers `false`). `true`
 * with none registered, which costs one lookup of the registry's own cached list.
 */
const canImprove = (tile, Improvement, player, ruleRegistry = RuleRegistry_1.instance) => {
    const rules = ruleRegistry.get(CanImprove);
    for (let index = 0; index < rules.length; index++) {
        const rule = rules[index];
        if (rule.validate(tile, Improvement, player) &&
            rule.process(tile, Improvement, player) === false) {
            return false;
        }
    }
    return true;
};
exports.canImprove = canImprove;
/**
 * `canImprove` as a `Criterion` for building `Improvement`, for the criteria of a worker's `Action` rule: asked about
 * `from` (the unit's own tile unless given) and the unit's player, as `terrainJob`'s `Available` criterion is. The
 * rules are looked up each time it's asked, not when it's made, so one registered later (by an add-on that loads after
 * the ruleset) still counts.
 */
const canImproveCriterion = (Improvement, ruleRegistry = RuleRegistry_1.instance) => new Criterion_1.default((unit, to, from = unit.tile()) => (0, exports.canImprove)(from, Improvement, unit.player(), ruleRegistry));
exports.canImproveCriterion = canImproveCriterion;
//# sourceMappingURL=CanImprove.js.map