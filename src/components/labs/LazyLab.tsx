import { Component, lazy, Suspense, type ReactNode } from 'react';
import type { LabRendererProps } from './LabRenderer';

// Labs pull in Recharts, so they load in their own chunk after the lesson text.
const LabRenderer = lazy(() =>
  import('./LabRenderer').then((module) => ({ default: module.LabRenderer })),
);

const PLACEHOLDER_CLASS =
  'flex min-h-[420px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#E2DFD7] px-4 text-center text-sm text-[#52525B]';

class LabErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className={PLACEHOLDER_CLASS}>
        <p>No se pudo cargar el laboratorio. Revisa tu conexión y recarga la página.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-md border border-[#1B4332] bg-[#1B4332] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#143326] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
        >
          Recargar página
        </button>
      </div>
    );
  }
}

export function LazyLab(props: LabRendererProps) {
  return (
    <LabErrorBoundary key={props.labId}>
      <Suspense
        fallback={
          <div aria-busy="true" className={PLACEHOLDER_CLASS}>
            Cargando laboratorio…
          </div>
        }
      >
        <LabRenderer {...props} />
      </Suspense>
    </LabErrorBoundary>
  );
}
