import Action from '@civ-clone/core-unit/Action';

/**
 * The ordinary step `action` takes its unit: the one a `SneakMove` stands for (library-unit's `step`), or `action`
 * itself. What follows a step (a ship taking its cargo, a unit leaving a ship) follows one that breaks a treaty too.
 */
export const stepOf = (action: Action): Action =>
  (action as Action & { step?: () => Action }).step?.() ?? action;

export default stepOf;
