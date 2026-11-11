import { SwapIcon } from '@/design-system/icons/SwapIcon';
import { IconButton } from '@/design-system/primitives/IconButton';
import { useTheme } from '@/design-system/theme/useTheme';

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <IconButton
      aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
      onClick={toggleTheme}
      className={className}
    >
      <SwapIcon from="sun" to="moon" swapped={theme === 'light'} className="size-4.5" />
    </IconButton>
  );
}
