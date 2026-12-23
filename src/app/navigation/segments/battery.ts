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
      title: "Purchase Register",
      path: "/battery/battery-purchase",
    },
  ],
};
