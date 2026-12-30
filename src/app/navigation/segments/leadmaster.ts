import { NavigationTree } from "@/@types/navigation";

export const leadmaster: NavigationTree = {
  id: "leadmaster",
  type: "root",
  title: "Lead Master",
  icon: "leadbuilder",
  path: "/leadmaster",
  childs: [

    // Goods Control Master section
    {
      id: "Tractor-label",
      type: "title",
      title: "Tractor Lead",
    },
    {
      id: "leadbuilder",
      type: "item",
      title: "New Tractor Lead",
      path: "/leadmaster/leadbuilder",
    },
    // {
    //   id: "leadbuilder",
    //   type: "item",
    //   title: "New Implement Lead",
    //   path: "/leadmaster/implementleadbuilder",
    // },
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

    // { id: "divider-implement", type: "divider" },
    // // Goods Control Master section
    // {
    //   id: "implement-label",
    //   type: "title",
    //   title: "Implement Lead",
    // },
    // {
    //   id: "leadbuilder",
    //   type: "item",
    //   title: "New Implement Lead",
    //   path: "/leadmaster/implementleadbuilder",
    // },
    // {
    //   id: "implement-quotationhistory",
    //   type: "item",
    //   title: "Quotation History",
    //   path: "/leadmaster/implement/quotationhistory",
    // },
    // {
    //   id: "implement-testdrivehistory",
    //   type: "item",
    //   title: "Testdrive History",
    //   path: "/leadmaster/implement/testdrivehistory",
    // },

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
    //  { id: "divider-implement", type: "divider" },
    // // Goods Control Master section
    // {
    //   id: "deliverychallan-label",
    //   type: "title",
    //   title: "Delivery Challan",
    // },

    // {
    //   id: "deliverychallan",
    //   type: "item",
    //   title: "Delivery Challan",
    //   path: "/leadmaster/deliverychallan",
    // },
  ],
};
