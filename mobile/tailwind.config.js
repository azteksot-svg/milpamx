/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#1B2A4A",
        "primary-light": "#3D5A88",
        accent: "#D9A441",
        "accent-soft": "#F4E7C7",
        action: "#FF6B4A",
        "action-soft": "#FFE1D8",
        success: "#1E9E6B",
        danger: "#D64545",
        bg: "#FAF8F5",
        surface: "#FFFFFF",
        ink: "#1A1A1A",
        "ink-muted": "#6B6F76",
        hairline: "#ECE7DE",
      },
      fontFamily: {
        heading: ["Poppins_600SemiBold"],
        "heading-bold": ["Poppins_700Bold"],
        body: ["Inter_400Regular"],
        "body-medium": ["Inter_500Medium"],
        "body-semi": ["Inter_600SemiBold"],
      },
      borderRadius: {
        card: "20px",
        pill: "999px",
      },
    },
  },
  plugins: [],
};
