import {
  hasMovesLeft,
  isNeighbouringTile,
} from '@civ-clone/core-unit/Rules/Action';
import City from '@civ-clone/core-city/City';
import canGainCity from '@civ-clone/core-city/lib/canGainCity';
import Criterion from '@civ-clone/core-rule/Criterion';
import Dependencies from '../Dependencies';
import DiplomaticMissions from '@civ-clone/base-unit-trait-diplomatic-missions/DiplomaticMissions';
import Tile from '@civ-clone/core-world/Tile';
import HasEmbassy from '@civ-clone/base-diplomacy/Rules/HasEmbassy';
import { hasOwnEmbassy } from '@civ-clone/base-diplomacy/lib/embassy';
import Unit from '@civ-clone/core-unit/Unit';
import * as bribeModule from '@civ-clone/base-unit-action-bribe-unit/BribeUnit';

export interface Diplomat {
  // The foreign city on `to` a unit with `DiplomaticMissions` on land could act on, or `null`.
  diplomatCity: (unit: Unit, to: Tile, from?: Tile) => City | null;
  // The criteria every action on a foreign city shares, in order: a neighbouring tile, moves left, and a `diplomatCity`.
  diplomatCriteria: Criterion[];
}

/**
 * A diplomatic mission's actions on a rival's city: next to it, with moves left, and not from the sea. Units in the city
 * don't matter: the unit never enters it.
 */
export const diplomat = ({
  cityRegistry,
}: Pick<Dependencies, 'cityRegistry'>): Diplomat => {
  const diplomatCity = (
    unit: Unit,
    to: Tile,
    from: Tile = unit.tile()
  ): City | null => {
    const city = cityRegistry.getByTile(to);

    return unit.hasTrait(DiplomaticMissions) &&
      from.isLand() &&
      city !== null &&
      city.player() !== unit.player()
      ? city
      : null;
  };

  return {
    diplomatCity,
    diplomatCriteria: [
      isNeighbouringTile,
      hasMovesLeft,
      new Criterion(
        (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
          diplomatCity(unit, to, from) !== null
      ),
    ],
  };
};

// Whether `unit` can steal from `city`: the ruleset's own test (what there is to take, and how often it may).
export type CanStealFrom = (unit: Unit, city: City) => boolean;

// Stealing from the city on `to`, as the ruleset's `canStealFrom` allows. List it after `diplomatCriteria`.
export const canSteal = (
  { cityRegistry }: Pick<Dependencies, 'cityRegistry'>,
  canStealFrom: CanStealFrom
): Criterion =>
  new Criterion((unit: Unit, to: Tile): boolean =>
    canStealFrom(unit, cityRegistry.getByTile(to)!)
  );

// The unit's player has no embassy of its own with the owner of the city on `to` yet (base-diplomacy's
//  `hasOwnEmbassy`: an `Embassy`), nor, with `ruleRegistry` given, one a `HasEmbassy` rule answers yes to. One a wonder
//  gives for a while (a `TemporaryEmbassy`) doesn't count: an embassy of its own outlasts it
//  (civ-clone/web-renderer#2050). List it after `diplomatCriteria`.
export const hasNoEmbassy = ({
  cityRegistry,
  interactionRegistry,
  ruleRegistry,
}: Pick<Dependencies, 'cityRegistry' | 'interactionRegistry'> &
  Partial<Pick<Dependencies, 'ruleRegistry'>>): Criterion =>
  new Criterion((unit: Unit, to: Tile): boolean => {
    const player = unit.player(),
      other = cityRegistry.getByTile(to)!.player();

    return (
      !hasOwnEmbassy({ interactionRegistry }, player, other) &&
      !(
        ruleRegistry !== undefined &&
        ruleRegistry
          .process(HasEmbassy, player, other)
          .some((answer: boolean): boolean => answer)
      )
    );
  });

// Whether `city` is its player's capital: the ruleset's own test.
export type IsCapital = (city: City) => boolean;

// The city on `to` can be incited to revolt: it isn't a capital. List it after `diplomatCriteria`.
export const canIncite = (
  {
    cityRegistry,
    ruleRegistry,
  }: Pick<Dependencies, 'cityRegistry'> &
    Partial<Pick<Dependencies, 'ruleRegistry'>>,
  isCapital: IsCapital
): Criterion =>
  new Criterion((unit: Unit, to: Tile): boolean => {
    const city = cityRegistry.getByTile(to)!;

    return !isCapital(city) && canGainCity(city, unit.player(), ruleRegistry);
  });

/**
 * Whether a unit can be bribed, as base-unit-action-bribe-unit's `bribe` module (its `BribeUnit` module, which every
 * release has) says: its `isBribable`, or else not its `Unbribable` trait. A release with neither (0.1.0) has every
 * unit bribable. Read from the module's namespace, so this package loads whichever release a game has.
 */
export const bribableOf = (
  bribe: object = bribeModule
): ((unit: Unit) => boolean) => {
  const { isBribable, Unbribable } = bribe as {
    isBribable?: unknown;
    Unbribable?: unknown;
  };

  if (typeof isBribable === 'function') {
    return isBribable as (unit: Unit) => boolean;
  }

  if (typeof Unbribable === 'function') {
    return (unit: Unit): boolean =>
      !unit.hasTrait(Unbribable as Parameters<Unit['hasTrait']>[0]);
  }

  return (): boolean => true;
};

const isBribable = bribableOf();

/**
 * The criteria for bribing a unit, in order: a neighbouring tile, moves left, `DiplomaticMissions`, not from the sea, no
 * city on `to`, and exactly one unit there, a foreign one that can be bribed (`isBribable`: not `Unbribable`). No peace
 * check: add one after these.
 */
export const bribeUnitCriteria = ({
  cityRegistry,
  unitRegistry,
}: Pick<Dependencies, 'cityRegistry' | 'unitRegistry'>): Criterion[] => [
  isNeighbouringTile,
  hasMovesLeft,
  new Criterion((unit: Unit): boolean => unit.hasTrait(DiplomaticMissions)),
  new Criterion((unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
    from.isLand()
  ),
  new Criterion(
    (unit: Unit, to: Tile): boolean => cityRegistry.getByTile(to) === null
  ),
  new Criterion((unit: Unit, to: Tile): boolean => {
    const units = unitRegistry.getByTile(to);

    return (
      units.length === 1 &&
      units[0].player() !== unit.player() &&
      isBribable(units[0])
    );
  }),
];

export default diplomat;
