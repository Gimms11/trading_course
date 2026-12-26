import type { LabId } from '../../types/course';
import { CompoundAndPandasLab } from './CompoundAndPandasLab';
import { DrawdownRecoveryLab } from './DrawdownRecoveryLab';
import { FrictionSimulatorLab } from './FrictionSimulatorLab';
import { PortfolioExplorerLab } from './PortfolioExplorerLab';
import { PreFlightChecklistLab } from './PreFlightChecklistLab';
import { ReturnsComparatorLab } from './ReturnsComparatorLab';

export interface LabRendererProps {
  labId: LabId;
  checklist: Record<string, boolean>;
  onToggleChecklist: (itemId: string) => void;
}

export function LabRenderer({ labId, checklist, onToggleChecklist }: LabRendererProps) {
  switch (labId) {
    case 'm0-compound-pandas':
      return <CompoundAndPandasLab />;
    case 'm1-returns-comparator':
      return <ReturnsComparatorLab />;
    case 'm2-drawdown-recovery':
      return <DrawdownRecoveryLab />;
    case 'm3-friction-simulator':
      return <FrictionSimulatorLab />;
    case 'm4-portfolio-explorer':
      return <PortfolioExplorerLab />;
    case 'm5-preflight-checklist':
      return <PreFlightChecklistLab checkedMap={checklist} onToggle={onToggleChecklist} />;
  }
}
