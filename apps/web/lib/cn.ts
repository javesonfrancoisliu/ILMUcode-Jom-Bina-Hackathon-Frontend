/**
 * Class name merger utility
 * Combines tailwind classes intelligently, handling overrides.
 *
 * tailwind-merge only knows Tailwind's default scale, so our custom tokens from
 * tailwind.config.ts are registered here. Without this, `p-2xl` fails to override
 * `pt-0`, and custom sizes like `text-label-md` are mistaken for colours and dropped.
 * Keep these lists in sync with tailwind.config.ts.
 */

import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'],
    },
    classGroups: {
      'font-size': [
        {
          text: [
            'display-lg',
            'display-lg-mobile',
            'display-md',
            'display-md-mobile',
            'headline-lg',
            'headline-lg-mobile',
            'headline-sm',
            'title-lg',
            'title-md',
            'body-lg',
            'body-md',
            'body-sm',
            'label-lg',
            'label-md',
            'label-sm',
            'stat-lg',
            'stat-lg-mobile',
            'stat-md',
          ],
        },
      ],
      shadow: [{ shadow: ['card'] }],
      duration: [{ duration: ['state-change', 'surface-enter', 'surface-exit'] }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export default cn
