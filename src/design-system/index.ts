/*
  The design system's public API. Features and the app import from '@/design-system' only.
  Inside the design system, import from the file itself to avoid cycles.
*/

export * from '@/design-system/tokens';
export * from '@/design-system/responsive';

export { Icon, type IconProps } from '@/design-system/icons/Icon';
export { type IconName } from '@/design-system/icons/icons';
export { SwapIcon } from '@/design-system/icons/SwapIcon';

export { type ButtonSize, type ButtonVariant, buttonStyles } from '@/design-system/primitives/buttonStyles';
export {
  Button,
  ButtonLink,
  type ButtonLinkProps,
  type ButtonProps,
} from '@/design-system/primitives/Button';
export { IconButton } from '@/design-system/primitives/IconButton';
export { ActionButton, type ActionButtonProps } from '@/design-system/primitives/ActionButton';
export { Crest } from '@/design-system/primitives/Crest';
export { Container } from '@/design-system/primitives/Container';
export { SectionTitle } from '@/design-system/primitives/SectionTitle';
export { SkipLink } from '@/design-system/primitives/SkipLink';
export { Tag } from '@/design-system/primitives/Tag';
export { VisuallyHidden } from '@/design-system/primitives/VisuallyHidden';

export { AnnouncerProvider } from '@/design-system/feedback/AnnouncerProvider';
export { useAnnounce } from '@/design-system/feedback/useAnnounce';

export { Reveal, type RevealProps } from '@/design-system/motion/Reveal';
export { type RevealVariant, useReveal } from '@/design-system/motion/useReveal';

export { THEME_STORAGE_KEY } from '@/design-system/theme/themeDom';
export { ThemeProvider } from '@/design-system/theme/ThemeProvider';
export { ThemeToggle } from '@/design-system/theme/ThemeToggle';
export { useTheme } from '@/design-system/theme/useTheme';
