type Size = 'sm' | 'md' | 'lg' | 'xl';

// Tailwind classes for each size (what the user sees)
const sizeMap: Record<Size, string> = {
  sm: 'h-9 w-9',
  md: 'h-12 w-12',
  lg: 'h-20 w-20',
  xl: 'h-28 w-28',
};

// Matching pixel values (tells the browser how much space to reserve)
const sizePx: Record<Size, number> = {
  sm: 36,
  md: 48,
  lg: 80,
  xl: 112,
};

// Describe the props so TypeScript knows `size` is one of the 4 options
type LogoProps = {
  size?: Size;
  alt?: string;
  className?: string;
};

/** Open Source Nepal mark: a peak (Himalaya) with a crimson sun, in brand blue. */
export default function Logo({ size = 'lg', alt = 'Open Source Nepal', className = '' }: LogoProps) {
  return (
    <img
      src="/oslogo.png"
      alt={alt}
      width={sizePx[size]}
      height={sizePx[size]}
      className={`${sizeMap[size]} rounded-lg ${className}`}
    />
  );
}