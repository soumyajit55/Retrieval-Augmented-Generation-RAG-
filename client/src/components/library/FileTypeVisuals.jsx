import { FileText, Image as ImageIcon } from 'lucide-react';
import {
  getFileAccentColor,
  getFileCategory,
  getSearchMatchSegments,
} from './fileTypeHelpers';

/**
 * Render consistent file-type icon matching the Stitch visual language.
 */
export function FileTypeIcon({ document, category: explicitCategory, className = 'w-4 h-4 shrink-0' }) {
  const category = explicitCategory || getFileCategory(document);
  const color = getFileAccentColor(category);

  if (category === 'img') {
    return <ImageIcon className={className} style={{ color }} aria-hidden="true" />;
  }
  return <FileText className={className} style={{ color }} aria-hidden="true" />;
}

/**
 * Safely highlight search query matches inside text strings.
 */
export function SearchHighlight({ text, query }) {
  const segments = getSearchMatchSegments(text, query);
  return segments.map((segment, index) => (
    segment.isMatch ? (
      <mark
        key={`${index}-${segment.text}`}
        className="rounded-sm bg-accent-container px-1 text-on-accent-container"
      >
        {segment.text}
      </mark>
    ) : (
      <span key={`${index}-${segment.text}`}>{segment.text}</span>
    )
  ));
}
