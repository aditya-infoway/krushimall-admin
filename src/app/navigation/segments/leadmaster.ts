import { NavigationTree } from "@/@types/navigation";

export const leadmaster: NavigationTree = {
  id: "leadmaster",
  type: "root",
  title: "Lead Master",
  icon: "leadbuilder",
  path: "/leadmaster",
  childs: [
    {
      id: "leadbuilder",
      type: "item",
      title: "Lead Builder Report",
      path: "/leadmaster/leadbuilder",
    },
     {
      id: "leadbuilder",
      type: "item",
      title: "Implement Lead Builder",
      path: "/leadmaster/implementleadbuilder",
    },
    {
      id: "Quatationhistory",
      type: "item",
      title: "Quotation History",
      path: "/leadmaster/Quatationhistory",
    },

    {
      id: "Testdrivehistory",
      type: "item",
      title: "Testdrive History",
      path: "/leadmaster/testdrivehistory",
    },

    { id: "divider-implement", type: "divider" },
    // Goods Control Master section
    {
      id: "followups-label",
      type: "title",
      title: "Follow-ups",
    },

  {
      id: "todayfollowups",
      type: "item",
      title: "Today Followups",
      path: "followups/todayfollowups",
    },
  ],
};
