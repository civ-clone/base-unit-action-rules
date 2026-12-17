import { holderOf } from '@civ-clone/core-territory/TileOwner';
import Criterion from '@civ-clone/core-rule/Criterion';
import Dependencies from '../Dependencies';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

// The player `unit` has a treaty with whose land `tile` is, or `null`: the ruleset's territory model.
export type PartnerOf = (unit: Unit, tile: Tile) => Player | null;

export interface PartnerCriteria {
  // The treaty partner a move onto `to` would trespass on: onto territory someone holds (core-territory), from land, from
  //  sea or off a ship; anywhere else, only from land onto land. Only from somewhere that isn't territory that partner
  //  holds, and only while none of the unit's player's own units are on `to` already.
  movePartner: (unit: Unit, to: Tile, from?: Tile) => Player | null;
  // A move onto `to` trespasses on a treaty partner's land. Cheap, and most tiles fail it: list it first.
  onPartnersLand: Criterion;
  // A move onto `to` trespasses on nobody's land.
  offPartnersLand: Criterion;
  // Pillaging `to` would damage a treaty partner's land.
  pillagingPartnersLand: Criterion;
  // Pillaging `to` would damage nobody's land.
  notPillagingPartnersLand: Criterion;
}

export const partnerCriteria = (
  { unitRegistry }: Pick<Dependencies, 'unitRegistry'>,
  partnerOf: PartnerOf
): PartnerCriteria => {
  const movePartner = (
    unit: Unit,
    to: Tile,
    from: Tile = unit.tile()
  ): Player | null => {
    if (holderOf(to) === null && (!from.isLand() || !to.isLand())) {
      return null;
    }

    const partner = partnerOf(unit, to);

    // A unit standing on territory the partner holds (core-territory: there when peace was made, or a border grew over
    //  it) can move about it, and so leave it, without trespassing. Only held territory: without borders, nothing
    //  changes.
    return partner !== null &&
      holderOf(from) !== partner &&
      !unitRegistry
        .getByTile(to)
        .some((tileUnit: Unit): boolean => tileUnit.player() === unit.player())
      ? partner
      : null;
  };

  return {
    movePartner,
    onPartnersLand: new Criterion(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
        movePartner(unit, to, from) !== null
    ),
    offPartnersLand: new Criterion(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
        movePartner(unit, to, from) === null
    ),
    pillagingPartnersLand: new Criterion(
      (unit: Unit, to: Tile): boolean => partnerOf(unit, to) !== null
    ),
    notPillagingPartnersLand: new Criterion(
      (unit: Unit, to: Tile): boolean => partnerOf(unit, to) === null
    ),
  };
};

export default partnerCriteria;
