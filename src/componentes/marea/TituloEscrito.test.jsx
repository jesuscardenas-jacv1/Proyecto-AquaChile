import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TituloEscrito, { MS_POR_LETRA } from './TituloEscrito';

const PARTES = [{ texto: 'Hola, Ignacia. Soy ' }, { texto: 'Marea', destacado: true }, { texto: '.' }];

describe('TituloEscrito', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.matchMedia = vi.fn().mockReturnValue({ matches: false });
  });
  afterEach(() => {
    vi.useRealTimers();
    delete window.matchMedia;
  });

  it('escribe el título letra por letra y deja el texto completo para el lector de pantalla', () => {
    const { container } = render(<TituloEscrito partes={PARTES} />);
    const titulo = screen.getByRole('heading', { name: 'Hola, Ignacia. Soy Marea.' });
    expect(titulo).toHaveTextContent(/^$/);
    act(() => vi.advanceTimersByTime(MS_POR_LETRA * 4));
    expect(titulo).toHaveTextContent('Hola');
    expect(container.querySelector('.marea-cursor-escritura')).not.toBeNull();
    act(() => vi.advanceTimersByTime(MS_POR_LETRA * 40));
    expect(titulo).toHaveTextContent('Hola, Ignacia. Soy Marea.');
    expect(titulo.querySelector('em')).toHaveTextContent('Marea');
    expect(container.querySelector('.marea-cursor-escritura')).toBeNull();
  });

  it('con "reducir movimiento" muestra el título entero de inmediato', () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    render(<TituloEscrito partes={PARTES} />);
    expect(screen.getByRole('heading')).toHaveTextContent('Hola, Ignacia. Soy Marea.');
  });
});
