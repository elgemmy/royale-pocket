import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/*
  tailwind-merge has to know the custom type scale, otherwise it reads text-label as a color and drops
  it when a text-ink class follows.
*/
const merge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: [
            'display',
            'title',
            'heading',
            'subheading',
            'lead',
            'body-lg',
            'action',
            'body',
            'label',
            'small',
            'micro',
          ],
        },
      ],
    },
  },
});

/** Joins class names and lets later Tailwind classes override earlier ones. */
export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs));
}
