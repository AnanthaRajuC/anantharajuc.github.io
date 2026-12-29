import mailIcon from 'lucide-static/icons/mail.svg?raw';
import { siFacebook, siReddit, siX } from 'simple-icons';
import { linkedinPath } from './icons';

const logo = (path: string, size = 24) =>
  `<svg viewBox="0 0 ${size} ${size}" fill="currentColor"><path d="${path}"/></svg>`;

/** Where a page can be shared. Plain links: nothing is loaded from these services unless someone clicks. */
export function shareTargets(url: string, title: string) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  return {
    facebook: { label: 'Facebook', colour: '#0866ff', icon: logo(siFacebook.path), href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    linkedin: { label: 'LinkedIn', colour: '#0a66c2', icon: logo(linkedinPath, 16), href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    x: { label: 'X', colour: '#000', icon: logo(siX.path), href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    reddit: { label: 'Reddit', colour: '#d93a00', icon: logo(siReddit.path), href: `https://www.reddit.com/submit?url=${u}&title=${t}` },
    email: { label: 'Email', colour: '#6b6259', icon: mailIcon, href: `mailto:?subject=${t}&body=${u}` },
  };
}
