import { NavigationTree } from "@/@types/navigation";

export const purchase: NavigationTree = {
  id: "purchase",
  type: "root",
  title: "Purchase MASTER",
  icon: "purchase",
  path: "/purchase",
  childs: [
    {
      id: "purchase-tractor",
      type: "item",
      title: "Tractor Purchase",
      path: "/purchase/tractor",
    },
    {
      id: "purchase-accessories",
      type: "item",
      title: "Accessories Purchase",
      path: "/purchase/accessories",
    },
    {
      id: "purchase-sparepart",
      type: "item",
      title: "Sparepart Purchase",
      path: "/purchase/spare-part",
    },
    // {
    //   id: "purchase-implement",
    //   type: "item",
    //   title: "Implement Purchase",
    //   path: "/purchase/implement-purchase",
    // },
  ],
};
