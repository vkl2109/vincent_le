export default {
  plugins: [
    {
      name: "fixture-origin",
      enforce: "pre",
      transform(code, id) {
        if (/\.tsx?$/.test(id) && !id.includes("node_modules"))
          return code.replaceAll("https://api.vincentkle.com", "http://127.0.0.1:59998");
      },
    },
  ],
  define: {
    "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify("fixture"),
  },
  test: {
    testTimeout: 15000,
    environment: "jsdom",
    include: ["tests/*.test.mjs"],
  },
};
