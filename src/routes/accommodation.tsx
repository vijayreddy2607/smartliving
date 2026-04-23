import { createFileRoute } from "@tanstack/react-router";
import { Accommodation } from "@/pages/Accommodation";

export const Route = createFileRoute("/accommodation")({
  component: Accommodation,
  validateSearch: (search: Record<string, unknown>) => ({
    area_id: typeof search.area_id === "string" ? search.area_id : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Accommodation Options — Smart Living Ecosystem" },
      {
        name: "description",
        content:
          "Browse PG, studio, 1BHK, and co-living options matched to your rent budget and food preferences.",
      },
    ],
  }),
});
