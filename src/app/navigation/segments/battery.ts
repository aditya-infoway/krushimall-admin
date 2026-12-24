import { NavigationTree } from "@/@types/navigation";

export const battery: NavigationTree = {
  id: "battery",
  type: "root",
  title: "Battery",
  icon: "battery",
  path: "/battery",
  childs: [
    {
      id: "battery",
      type: "item",
      title: "Brand",
      path: "/battery/BatteryBrand",
    },
    {
      id: "battery",
      type: "item",
      title: "Battery Item",
      path: "/battery/BatteryItem",
    },
    {
      id: "battery",
      type: "item",
      title: "Battery Purchase Register",
      path: "/battery/battery-purchase",
    },

    { id: "divider-tyer", type: "divider" },

    {
      id: "tyermaster-label",
      type: "title",
      title: "Tyre Master",
    },
    {
      id: "tyre",
      type: "item",
      title: "Brand",
      path: "/tyre/TyreBrand",
    },
    {
      id: "tyre",
      type: "item",
      title: "Tyre Item",
      path: "/tyre/TyreItem",
    },
    {
      id: "tyre",
      type: "item",
      title: "Tyre Purchase Register",
      path: "/tyre/tyre-purchase",
    },
  ],
};
