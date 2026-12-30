import { NavigationTree } from "@/@types/navigation";

export const goodcontrol: NavigationTree = {
  id: "goodscontrol",
  type: "root",
  title: "Inventory",
  path: "/goodscontrol",
  icon: "control",
  childs: [
    {
      id: "tractorinventory",
      type: "item",
      title: "Tractor Inventory",
      path: "/goodscontrol/tractorinventory",
    },
    {
      id: "accessoriesinventory",
      type: "item",
      title: "Accessories Inventory",
      path: "/goodscontrol/accessoriesinventory",
    },
    {
      id: "sparepartinventory",
      type: "item",
      title: "Spareparts Inventory",
      path: "/goodscontrol/sparepartsinventory",
    },
    // {
    //   id: "implementinventory",
    //   type: "item",
    //   title: "Implement Inventory",
    //   path: "/goodscontrol/implementinventory",
    // },
    // {
    //   id: "BatteryInventory",
    //   type: "item",
    //   title: "Battery Inventory",
    //   path: "/goodscontrol/BatteryInventory",
    // },
    // {
    //   id: "TyreInventory",
    //   type: "item",
    //   title: "Tyre Inventory",
    //   path: "/goodscontrol/TyreInventory",
    // },
    { id: "divider-implement", type: "divider" },
    {
      id: "stocktransfer-label",
      type: "title",
      title: "Stock Transfer",
    },
    {
      id: "vehiclestock",
      type: "item",
      title: "Vehicle Stock Transfer",
      path: "stocktransfer/vehiclestock",
    },
  ],
};
