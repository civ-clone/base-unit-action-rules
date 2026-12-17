import Action from '@civ-clone/core-unit/Action';
import { Disembark, Move, SneakMove } from '@civ-clone/library-unit/Actions';
import { expect } from 'chai';
import { stepOf } from '../lib/stepOf';

describe('stepOf', (): void => {
  const from = {} as any,
    to = {} as any,
    unit = {} as any,
    enemy = {} as any;

  it('should be the action itself, for any but one that breaks a treaty', (): void => {
    const move = new Move(from, to, unit),
      action = new Action(from, to, unit);

    expect(stepOf(move)).equal(move);
    expect(stepOf(action)).equal(action);
  });

  it('should be the move, or the landing, a `SneakMove` stands for', (): void => {
    const move = stepOf(new SneakMove(from, to, unit, enemy)),
      landing = stepOf(
        new SneakMove(from, to, unit, enemy, undefined, {} as any)
      );

    expect(move).instanceOf(Move).not.instanceOf(Disembark);
    expect(landing).instanceOf(Disembark);
    expect(landing.to()).equal(to);
  });
});
