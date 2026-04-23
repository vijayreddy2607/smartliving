import { createFileRoute } from "@tanstack/react-router";
import { UserProfile } from "@/pages/UserProfile";

export const Route = createFileRoute("/profile")({
  component: UserProfile,
  head: () => ({
    meta: [
      { title: "User Profile — Smart Living Ecosystem" },
      {
        name: "description",
        content:
          "Tell us about yourself — your salary, lifestyle, and commute preferences so we can personalise your Smart Living plan.",
      },
    ],
  }),
});
