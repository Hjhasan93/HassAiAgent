import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** Kestrel uses custom font-size tokens; teach tailwind-merge so `text-label-md` and `text-primary` don't collide. */
const merge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display-lg", "display-lg-mobile", "headline-lg", "headline-lg-mobile", "headline-md",
            "title-lg", "title-md", "body-lg", "body-md", "body-sm",
            "label-lg", "label-md", "label-sm", "mono-md",
          ],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs));
}
