export default function BrandLogo({ light = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  const titleSize = size === 'sm' ? 'text-lg' : 'text-xl sm:text-2xl';
  const subSize = size === 'sm' ? 'text-[9px]' : 'text-[10px]';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-full flex items-center justify-center border ${
          light
            ? 'bg-white/10 border-[#C89B3C]/60 text-[#E5C77B]'
            : 'bg-[#0F3D2E] border-[#C89B3C] text-[#E5C77B]'
        } shadow-sm`}
      >
        <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M18 4C18 4 10 13.5 10 20.5C10 25.1944 13.5817 29 18 29C22.4183 29 26 25.1944 26 20.5C26 13.5 18 4 18 4Z"
            stroke="currentColor"
            strokeWidth="1.8"
            fill="currentColor"
            fillOpacity="0.14"
          />
          <path
            d="M14.5 21.5C14.5 23.433 16.067 25 18 25C19.933 25 21.5 23.433 21.5 21.5"
            stroke="#C89B3C"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="18" cy="14" r="1.5" fill="#C89B3C" />
        </svg>
      </div>
      <div className="leading-none">
        <div
          className={`font-display font-bold tracking-wider ${titleSize} ${
            light ? 'text-white' : 'text-[#0F3D2E]'
          }`}
        >
          KUBRESHWAR
        </div>
        <div
          className={`font-sans font-semibold tracking-[0.26em] uppercase ${subSize} ${
            light ? 'text-[#E5C77B]' : 'text-[#C89B3C]'
          } mt-0.5`}
        >
          DAIRY
        </div>
      </div>
    </div>
  );
}
