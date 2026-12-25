import type { CourseModule } from '../../types/course';
import { m0Fundamentos } from './m0Fundamentos';
import { m1EtfsSeries } from './m1EtfsSeries';
import { m2MetricasRiesgo } from './m2MetricasRiesgo';
import { m3BacktestingSesgos } from './m3BacktestingSesgos';
import { m4RotacionMomentum } from './m4RotacionMomentum';
import { m5PaperTrading } from './m5PaperTrading';

export const MODULES: CourseModule[] = [
  m0Fundamentos,
  m1EtfsSeries,
  m2MetricasRiesgo,
  m3BacktestingSesgos,
  m4RotacionMomentum,
  m5PaperTrading,
];

export function getModuleById(id: string): CourseModule {
  return MODULES.find((module) => module.id === id) ?? MODULES[0];
}
