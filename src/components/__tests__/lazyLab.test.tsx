import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { LazyLab } from '../labs/LazyLab';

vi.mock('../labs/LabRenderer', () => {
  throw new Error('chunk not found');
});

it('offers a reload when the lab chunk cannot be downloaded, without breaking the page', async () => {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    render(
      <>
        <p>Contenido del módulo</p>
        <LazyLab labId="m0-compound-pandas" checklist={{}} onToggleChecklist={() => {}} />
      </>,
    );
    expect(await screen.findByRole('button', { name: 'Recargar página' })).toBeInTheDocument();
    expect(screen.getByText('Contenido del módulo')).toBeInTheDocument();
  } finally {
    errorSpy.mockRestore();
  }
});
