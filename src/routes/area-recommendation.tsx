import { createFileRoute } from "@tanstack/react-router";
import { AreaRecommendation } from "@/pages/AreaRecommendation";

export const Route = createFileRoute("/area-recommendation")({
  component: AreaRecommendation,
  head: () => ({
    meta: [
      { title: "Best Areas For You — Smart Living Ecosystem" },
      {
        name: "description",
        content:
          "Discover the top 3 Pune areas that match your budget, commute tolerance, and lifestyle preferences.",
      },
    ],
  }),
});
