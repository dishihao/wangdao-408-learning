export default {
  base: "/wangdao-408-learning/",
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (
            id.includes("/node_modules/react") ||
            id.includes("/node_modules/scheduler")
          )
            return "react";
          if (id.includes("/node_modules/zod")) return "validation";
        },
      },
    },
  },
};
