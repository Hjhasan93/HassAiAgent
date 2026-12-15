import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";
import animate from "tailwindcss-animate";

/**
 * Kestrel design tokens — carried over 1:1 from the imported design.
 * shadcn/ui semantic aliases (background, foreground, ring, border, …) are
 * mapped onto the same palette via CSS variables in src/index.css so that
 * stock shadcn components inherit the Kestrel look without restyling.
 */
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: "1.5rem", screens: { "2xl": "1280px" } },
    extend: {
      colors: {
        background: "#070B14",
        "on-background": "#E1E2EC",
        surface: "#070B14",
        "on-surface": "#E1E2EC",
        "surface-container-lowest": "#05080F",
        "surface-container-low": "#0B1221",
        "surface-container": "#111A2E",
        "surface-container-high": "#18243E",
        "surface-container-highest": "#1E2D4D",
        "on-surface-variant": "#94A3B8",
        primary: "#4D8EFF",
        "on-primary": "#001A42",
        "primary-container": "#13264A",
        "on-primary-container": "#ADC6FF",
        secondary: "#81AAFF",
        "on-secondary": "#001A42",
        "secondary-container": "#182F59",
        "on-secondary-container": "#D8E2FF",
        tertiary: "#FFB786",
        "on-tertiary": "#311400",
        success: "#22C55E",
        "on-success": "#052E16",
        "success-container": "#0D2E1E",
        "on-success-container": "#86EFAC",
        error: "#FFB4AB",
        "on-error": "#690005",
        outline: "#6B7A90",
        "outline-variant": "#1E293B",

        // shadcn/ui semantic aliases
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        foreground: "hsl(var(--foreground))",
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
      },
      borderRadius: {
        sm: "6px",
        DEFAULT: "8px",
        md: "12px",
        lg: "16px",
        xl: "24px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "80px",
        "page-margin": "32px",
      },
      fontFamily: {
        display: ["var(--font-mulish)", "sans-serif"],
        headline: ["var(--font-mulish)", "sans-serif"],
        title: ["var(--font-instrument)", "sans-serif"],
        body: ["var(--font-instrument)", "sans-serif"],
        label: ["var(--font-instrument)", "sans-serif"],
        mono: ["var(--font-source-code)", "monospace"],
      },
      fontSize: {
        "display-lg": ["52px", { lineHeight: "58px", letterSpacing: "-1.2px", fontWeight: "800" }],
        "display-lg-mobile": ["32px", { lineHeight: "38px", letterSpacing: "-0.6px", fontWeight: "800" }],
        "headline-lg": ["36px", { lineHeight: "44px", letterSpacing: "-0.6px", fontWeight: "700" }],
        "headline-lg-mobile": ["26px", { lineHeight: "32px", letterSpacing: "-0.4px", fontWeight: "700" }],
        "headline-md": ["24px", { lineHeight: "30px", letterSpacing: "-0.3px", fontWeight: "700" }],
        "title-lg": ["20px", { lineHeight: "26px", letterSpacing: "-0.2px", fontWeight: "700" }],
        "title-md": ["16px", { lineHeight: "24px", letterSpacing: "0px", fontWeight: "600" }],
        "body-lg": ["17px", { lineHeight: "27px", letterSpacing: "0px", fontWeight: "400" }],
        "body-md": ["15px", { lineHeight: "23px", letterSpacing: "0px", fontWeight: "400" }],
        "body-sm": ["13px", { lineHeight: "20px", letterSpacing: "0px", fontWeight: "400" }],
        "label-lg": ["14px", { lineHeight: "20px", letterSpacing: "0.1px", fontWeight: "600" }],
        "label-md": ["12px", { lineHeight: "16px", letterSpacing: "0.2px", fontWeight: "600" }],
        "label-sm": ["12px", { lineHeight: "16px", letterSpacing: "0.6px", fontWeight: "600" }],
        "mono-md": ["13px", { lineHeight: "20px", letterSpacing: "0px", fontWeight: "500" }],
      },
      transitionDuration: { "state-change": "120ms", "surface-enter": "220ms" },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
      },
      keyframes: {
        "collapsible-down": { from: { height: "0" }, to: { height: "var(--radix-collapsible-content-height)" } },
        "collapsible-up": { from: { height: "var(--radix-collapsible-content-height)" }, to: { height: "0" } },
        "surface-in": { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "translateY(0)" } },
      },
      animation: {
        "collapsible-down": "collapsible-down 220ms cubic-bezier(0.2, 0, 0, 1)",
        "collapsible-up": "collapsible-up 180ms cubic-bezier(0.2, 0, 0, 1)",
        "surface-in": "surface-in 220ms cubic-bezier(0.2, 0, 0, 1) both",
      },
    },
  },
  plugins: [forms({ strategy: "class" }), animate],
};

export default config;
