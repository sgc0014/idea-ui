import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      animation: {
        "text-gradient": "text-gradient 1.3s linear infinite",
      },
      keyframes: {
        "text-gradient": {
          to: {
            backgroundPosition: "200% center",
          },
        },
      },
      backgroundImage: {
        gradient: "linear-gradient(90deg, hsl(236 84% 57%), hsl(195 99% 55%))",
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        foreground: "hsl(var(--foreground))",
        text: "hsl(var(--text))",
        brand: {
          primary: "hsl(var(--brand-primary))",
          secondary: "hsl(var(--brand-secondary))",
          tertiary: "hsl(var(--brand-tertiary))",
        },
        background: {
          DEFAULT: "hsl(var(--background))",
          first: "hsl(var(--background-first))",
          second: "hsl(var(--background-second))",
          active: "hsla(var(--background-active))",
          hover: "hsla(var(--background-hover))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          lighter: "hsl(var(--primary-lighter))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        success: "hsl(var(--success))",
        error: "hsl(var(--error))",
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        gray: {
          "50": "hsl(var(--gray-50))",
          "100": "hsl(var(--gray-100))",
          "200": "hsl(var(--gray-200))",
          "300": "hsl(var(--gray-300))",
          "400": "hsl(var(--gray-400))",
          "500": "hsl(var(--gray-500))",
          "700": "hsl(var(--gray-700))",
          "900": "hsl(var(--gray-900))",
        },
        chart: {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))",
        },
        automation: {
          node: {
            border: {
              from: "hsl(var(--automation-node-border-from))",
              to: "hsl(var(--automation-node-border-to))",
            },
          },
          trigger: {
            bg: "hsl(var(--automation-trigger-bg))",
            border: "hsl(var(--automation-trigger-border))",
            text: "hsl(var(--automation-trigger-text))",
          },
          action: {
            bg: "hsl(var(--automation-action-bg))",
            border: "hsl(var(--automation-action-border))",
            text: "hsl(var(--automation-action-text))",
          },
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        logsBackground: "hsl(var(--logs-background))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require("tailwindcss-animate"),
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require("tailwind-scrollbar"),
  ],
} satisfies Config;
