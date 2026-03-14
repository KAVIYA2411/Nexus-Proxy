export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                cyber: {
                    black: '#0A0F15',      // App Background
                    dark: '#0F172A',       // Header/Rail Background
                    panel: '#1E293B',      // Panel Background (Elevated)
                    border: '#334155',     // Universal Border
                    neonCyan: '#3B82F6',   // Primary Blue Accent (re-purposed)
                    neonGreen: '#10B981',  // Success/200 Status
                    neonPink: '#EF4444',   // Danger/Errors
                    textGray: '#94A3B8',   // Muted Text
                    textWhite: '#F8FAFC'   // Primary Text
                }
            },
            fontFamily: {
                sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
                mono: ['JetBrains Mono', 'Menlo', 'Monaco', 'Consolas', 'Liberation Mono', 'Courier New', 'monospace'],
            },
            backgroundImage: {
                'cyber-grid': 'none' // Removed the grid
            }
        },
    },
    plugins: [],
}
