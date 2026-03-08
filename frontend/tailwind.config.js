/** @type {import('tailwindcss').Config} */
module.exports = {
        content: [
                "./src/**/*.{js,ts,jsx,tsx,mdx}",
        ],
        theme: {
                extend: {},
        },
        plugins: [],
        safelist: [
                { pattern: /border-(cyan|green|yellow|orange|purple|pink|gray|red|blue)-500/ },
                { pattern: /bg-(cyan|green|yellow|orange|purple|pink|gray|red|blue)-500/ },
                { pattern: /text-(cyan|green|yellow|orange|purple|pink|gray|red|blue)-400/ },
        ],
}
