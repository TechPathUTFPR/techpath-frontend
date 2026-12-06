'use client';

import Link from 'next/link';
import Image from 'next/image';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useState } from 'react';

export function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const alturas = { sm: 28, md: 44, lg: 84 };
  const h = alturas[size];
  return (
    <span className="inline-flex items-center gap-2" aria-label="TechPath">
      <Image src="/icon.png" alt="" width={Math.round(h * 1.27)} height={h} priority />
      <Image
        src="/wordmark.png"
        alt="TechPath"
        width={Math.round(h * 0.78 * 4.6)}
        height={Math.round(h * 0.78)}
        priority
      />
    </span>
  );
}

type Variante = 'primario' | 'claro' | 'contorno' | 'perigo' | 'escuro';

const estilos: Record<Variante, string> = {
  primario: 'bg-brand-600 text-white hover:bg-brand-700 disabled:bg-brand-400',
  claro: 'bg-brand-100 text-brand-800 hover:bg-brand-200 disabled:opacity-60',
  contorno: 'bg-white text-ink border border-line hover:bg-brand-50 disabled:opacity-60',
  perigo: 'bg-danger text-white hover:opacity-90 disabled:opacity-60',
  escuro: 'bg-navy text-white hover:bg-brand-800 disabled:opacity-60',
};
const base =
  'inline-flex items-center justify-center rounded-md px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed text-center';

export function Button({
  variante = 'primario',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante }) {
  return <button {...props} className={`${base} ${estilos[variante]} ${className}`} />;
}

export function ButtonLink({
  href,
  variante = 'primario',
  className = '',
  children,
}: {
  href: string;
  variante?: Variante;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={`${base} ${estilos[variante]} ${className}`}>
      {children}
    </Link>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl bg-white shadow-[0_2px_10px_rgba(40,20,90,0.08)] ${className}`}>
      {children}
    </div>
  );
}

export function ProgressBar({ valor, rotulo }: { valor: number; rotulo?: string }) {
  const v = Math.max(0, Math.min(100, valor));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(v)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={rotulo ?? 'Progresso'}
      className="h-2 w-full overflow-hidden rounded-full bg-line"
    >
      <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${v}%` }} />
    </div>
  );
}

/** Capa quadrada escura das trilhas/resultados (o Figma usa um bloco azul-marinho). */
export function Capa({
  codigo,
  className = '',
}: {
  codigo: string | null | undefined;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={`flex items-center justify-center rounded-lg bg-navy text-3xl font-extrabold tracking-wider text-brand-200 ${className}`}
    >
      {codigo ?? '·'}
    </div>
  );
}

export function Alerta({
  tipo = 'erro',
  children,
}: {
  tipo?: 'erro' | 'info' | 'ok';
  children: ReactNode;
}) {
  const cor =
    tipo === 'erro'
      ? 'bg-red-50 text-danger border-red-200'
      : tipo === 'ok'
        ? 'bg-green-50 text-green-800 border-green-200'
        : 'bg-brand-50 text-brand-800 border-brand-200';
  return (
    <div role={tipo === 'erro' ? 'alert' : 'status'} className={`rounded-md border px-3 py-2 text-sm ${cor}`}>
      {children}
    </div>
  );
}

export function Campo({
  rotulo,
  id,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { rotulo: string; id: string }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-bold text-brand-600">
        {rotulo}
      </label>
      <input
        id={id}
        {...props}
        className="rounded-md border border-line bg-white px-3 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-brand-600"
      />
    </div>
  );
}

/** Campo de senha com controle local para conferir o valor digitado. */
export function SenhaCampo({
  rotulo,
  id,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  rotulo: string;
  id: string;
}) {
  const [visivel, setVisivel] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-bold text-brand-600">
        {rotulo}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visivel ? 'text' : 'password'}
          {...props}
          className="w-full rounded-md border border-line bg-white px-3 py-2.5 pr-20 text-sm text-ink placeholder:text-muted/70 focus:border-brand-600"
        />
        <button
          type="button"
          className="absolute inset-y-0 right-2 text-xs font-semibold text-brand-600 hover:text-brand-800"
          onClick={() => setVisivel((atual) => !atual)}
          aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}
        >
          {visivel ? 'Ocultar' : 'Mostrar'}
        </button>
      </div>
    </div>
  );
}

export function Abas<T extends string>({
  opcoes,
  ativa,
  hrefDe,
}: {
  opcoes: { valor: T; rotulo: string }[];
  ativa: T;
  hrefDe: (valor: T) => string;
}) {
  return (
    <div className="flex gap-2" role="tablist">
      {opcoes.map((o) => (
        <Link
          key={o.valor}
          href={hrefDe(o.valor)}
          role="tab"
          aria-selected={o.valor === ativa}
          className={`rounded-md border px-3 py-1 text-xs font-semibold ${
            o.valor === ativa
              ? 'border-brand-600 bg-brand-100 text-brand-800'
              : 'border-brand-200 bg-white text-ink hover:bg-brand-50'
          }`}
        >
          {o.rotulo}
        </Link>
      ))}
    </div>
  );
}

export function Vazio({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-brand-200 bg-white/60 p-8 text-center text-sm text-muted">
      {children}
    </div>
  );
}
