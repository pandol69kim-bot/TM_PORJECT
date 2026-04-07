interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
}

const sizeClass = {
  sm: 'w-3 h-3',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
};

export function Spinner({ size = 'md' }: SpinnerProps) {
  return (
    <svg
      className={`animate-spin rounded-full border-2 border-current border-t-transparent ${sizeClass[size]}`}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
    />
  );
}
