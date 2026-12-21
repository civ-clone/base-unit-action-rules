import UnitTrait from '@civ-clone/core-unit/UnitTrait';

/**
 * A unit type with this trait never has a home city: `setHomeCityCriteria` never offers it the order to set one, so no
 *  city supports it, and losing a city never costs it.
 */
export class NoHomeCity extends UnitTrait {}

export default NoHomeCity;
