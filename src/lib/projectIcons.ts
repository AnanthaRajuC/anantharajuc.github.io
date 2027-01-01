import gatewayIcon from 'lucide-static/icons/database-zap.svg?raw';
import { siSpringboot } from 'simple-icons';

// The names used for `icon` in src/content/pages/projects.md.
export const projectIcons: Record<string, string> = {
  gateway: gatewayIcon,
  spring: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="${siSpringboot.path}"/></svg>`,
};
