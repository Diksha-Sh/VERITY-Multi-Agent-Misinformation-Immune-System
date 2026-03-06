/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                dark: '#0D0D1A',
                card: '#12122b',
                border: '#2D2D44',
                cyan: '#7DD3FC',
                indigo: '#818CF8',
                green: '#4ADE80',
                amber: '#FBB916',
                orange: '#F97316',
                red: '#EF4444',
                white: '#F1F5F9',
                muted: '#94A3B8',
                dim: '#4B5563'
            },
            fontFamily: {
                sans: ['"DM Sans"', 'sans-serif'],
                heading: ['"Syne"', 'sans-serif'],
                mono: ['"JetBrains Mono"', 'monospace']
            }
        },
    },
    plugins: [],
}
