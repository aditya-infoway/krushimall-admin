import { NavigationTree } from "@/@types/navigation";

export const dashboards: NavigationTree = {
  id: "dashboards",
  type: "root",
  title: "Dashboards",
  icon: "dashboards",
  path: "/dashboards",
  childs: [
    {
      id: "dashboard",
      type: "item",
      title: "Dashboard",
      path: "/dashboards/dashboard",
    },
    {
      id: "inventory",
      type: "item",
      title: "Inventory",
      path: "/dashboards/inventory",
    },
    {
      id: "branchwiseInventory",
      type: "item",
      title: "Branch Wise Inventory",
      path: "/dashboards/branchwiseInventory",
    },

    { id: "divider-franchise", type: "divider" },

    {
      id: "franchise",
      type: "title",
      title: "Create Login",
    },

    {
      id: "franchise",
      type: "item",
      title: "Create Franchise",
      path: "/dashboards/franchise",
    },

    {
      id: "franchise",
      type: "item",
      title: "Create Vendor Admin",
      path: "/dashboards/vendorAdmin",
    },
  ],
};
