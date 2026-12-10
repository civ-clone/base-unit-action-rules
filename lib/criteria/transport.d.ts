import Criterion from '@civ-clone/core-rule/Criterion';
import Dependencies from '../Dependencies';
export interface TransportCriteria {
  embarkCriteria: Criterion[];
  disembarkCriteria: Criterion[];
  unloadCriteria: Criterion[];
}
export declare const transport: ({
  ruleRegistry,
  transportRegistry,
  unitRegistry,
}: Pick<Dependencies, 'transportRegistry' | 'unitRegistry'> &
  Partial<Pick<Dependencies, 'ruleRegistry'>>) => TransportCriteria;
export default transport;
