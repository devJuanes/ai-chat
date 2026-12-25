/** Logo de MaTienda: una bolsa que sonríe. `compact="sm"` deja solo la bolsa en celular. */
export default function Brand({ compact, light }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 36 36" className="size-9 shrink-0" aria-hidden="true">
        <rect width="36" height="36" rx="10" fill="#f55a0a" />
        <path d="M13 14v-1.500a5 5 0 0 1 10 0V14" stroke="#fff" strokeWidth="2.400" fill="none" strokeLinecap="round" />
        <path d="M9.500 14h17l1.200 12a2 2 0 0 1-2 2.200H10.300a2 2 0 0 1-2-2.200Z" fill="#fff" />
        <path d="M14 19.500c.5 4.500 7.500 4.500 8 0" stroke="#f55a0a" strokeWidth="2.400" fill="none" strokeLinecap="round" />
      </svg>
      <span className={`text-[24px] font-bold tracking-[-0.03em] ${compact === 'sm' ? 'hidden sm:inline' : ''} ${light ? 'text-white' : ''}`}>MaTienda</span>
    </span>
  );
}
