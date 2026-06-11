/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable no-undef */
/** @type {import('tailwindcss').Config} */

module.exports = {
  mode: "jit",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}", "./safelist.txt"],
  darkMode: ["class", "class"],
  theme: {
  	fontFamily: {
  		sans: [
  			'Inter',
  			'ui-sans-serif',
  			'system-ui',
  			'-apple-system',
  			'BlinkMacSystemFont',
  			'Segoe UI',
  			'Roboto',
  			'Helvetica Neue',
  			'Arial',
  			'Noto Sans',
  			'sans-serif',
  			'Apple Color Emoji',
  			'Segoe UI Emoji',
  			'Segoe UI Symbol',
  			'Noto Color Emoji'
  		],
  		serif: [
  			'ui-serif',
  			'Georgia',
  			'Cambria',
  			'Times New Roman',
  			'Times',
  			'serif'
  		],
  		mono: [
  			'ui-monospace',
  			'SFMono-Regular',
  			'Menlo',
  			'Monaco',
  			'Consolas',
  			'Liberation Mono',
  			'Courier New',
  			'monospace'
  		]
  	},
  	screens: {
  		xs: '576px',
  		sm: '640px',
  		md: '768px',
  		lg: '1024px',
  		xl: '1280px',
  		'2xl': '1536px'
  	},
  	extend: {
  		colors: {
  			'dark-text-primary': '#09090B',
  			'dark-text-secondary': '#71717A',
  			'green-success': '#27AE60',
  			'yellow-warning': 'rgba(255,189,0,1)',
  			'yellow-warning-background': 'rgba(255,189,0,0.3)',
  			'yellow-warning-background-light': 'rgba(255,189,0,0.1)',
  			'red-alert': '#bf0603',
  			'red-alert-background': 'rgba(191,6,3,0.2)',
  			'red-alert-background-light': 'rgba(191,6,3,0.05)',
  			'blue-primary': '#1465FF',
  			primary: 'var(--primary)',
  			'primary-deep': 'var(--primary-deep)',
  			'primary-mild': 'var(--primary-mild)',
  			'primary-subtle': 'var(--primary-subtle)',
  			error: 'var(--error)',
  			'error-subtle': 'var(--error-subtle)',
  			success: 'var(--success)',
  			'success-subtle': 'var(--success-subtle)',
  			info: 'var(--info)',
  			'info-subtle': 'var(--info-subtle)',
  			warning: 'var(--warning)',
  			'warning-subtle': 'var(--warning-subtle)',
  			neutral: 'var(--neutral)',
  			'gray-50': 'var(--gray-50)',
  			'gray-100': 'var(--gray-100)',
  			'gray-200': 'var(--gray-200)',
  			'gray-300': 'var(--gray-300)',
  			'gray-400': 'var(--gray-400)',
  			'gray-500': 'var(--gray-500)',
  			'gray-600': 'var(--gray-600)',
  			'gray-700': 'var(--gray-700)',
  			'gray-800': 'var(--gray-800)',
  			'gray-900': 'var(--gray-900)',
  			'gray-950': 'var(--gray-950)'
  		},
  		typography: '(theme) => ({\r\n        DEFAULT: {\r\n          css: {\r\n            color: theme("colors.gray.500"),\r\n            maxWidth: "65ch",\r\n          },\r\n        },\r\n        invert: {\r\n          css: {\r\n            color: theme("colors.gray.400"),\r\n          },\r\n        },\r\n      })',
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			},
			"collapse-down": {
				from: { height: "0", opacity: "0", transform: "translateY(-10px)" },
				to: { height: "var(--radix-collapsible-content-height)", opacity: "1", transform: "translateY(0)" },
			},
			"collapse-up": {
				from: { height: "var(--radix-collapsible-content-height)", opacity: "1", transform: "translateY(0)" },
				to: { height: "0", opacity: "0", transform: "translateY(-10px)" },
			},
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0s ease-out',
			"collapse-down": "collapse-down 0.2s ease-out",
			"collapse-up": "collapse-up 0.2s ease-out",
  		}
  	}
  },
  plugins: [require("@tailwindcss/typography"), require("tailwindcss-animate")],
};
