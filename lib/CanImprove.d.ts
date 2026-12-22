import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Criterion from '@civ-clone/core-rule/Criterion';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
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
export declare class CanImprove extends Rule<
  [Tile, typeof TileImprovement, Player],
  boolean
> {}
export default CanImprove;
/**
 * Whether no `CanImprove` rule whose criteria match refuses `Improvement` on `tile` for `player` (answers `false`). `true`
 * with none registered, which costs one lookup of the registry's own cached list.
 */
export declare const canImprove: (
  tile: Tile,
  Improvement: typeof TileImprovement,
  player: Player,
  ruleRegistry?: RuleRegistry
) => boolean;
/**
 * `canImprove` as a `Criterion` for building `Improvement`, for the criteria of a worker's `Action` rule: asked about
 * `from` (the unit's own tile unless given) and the unit's player, as `terrainJob`'s `Available` criterion is. The
 * rules are looked up each time it's asked, not when it's made, so one registered later (by an add-on that loads after
 * the ruleset) still counts.
 */
export declare const canImproveCriterion: (
  Improvement: typeof TileImprovement,
  ruleRegistry?: RuleRegistry
) => Criterion;
