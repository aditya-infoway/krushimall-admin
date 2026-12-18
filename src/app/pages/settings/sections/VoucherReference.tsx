import { useMemo, useState } from "react";
import {
  Search,
  Wallet,
//   Landmark,
  ReceiptText,
  Boxes,
  FileText,
  Shapes,
} from "lucide-react";

interface VoucherItem {
  code: string;
  prefixFor: string; // prefixForOptions ki value
  title: string;
  description: string;
}

interface VoucherGroup {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  items: VoucherItem[];
}

// NOTE: code wahi rakhna jo Prefix Settings me set hai.
// LEAD, JOBCARD aur CUSTOMER ke code mujhe nahi pata, unhe apne hisaab se badal lena.
const GROUPS: VoucherGroup[] = [
  {
    title: "Payments",
    icon: Wallet,
    items: [
      {
        code: "CP",
        prefixFor: "CASH_PAYMENT",
        title: "Cash Payment",
        description: "Payment made in cash",
      },
      {
        code: "BP",
        prefixFor: "BANK_PAYMENT",
        title: "Bank Payment",
        description: "Payment made through bank",
      },
    ],
  },
  {
    title: "Receipts",
    icon: ReceiptText,
    items: [
      {
        code: "CR",
        prefixFor: "CASH_RECEIPT",
        title: "Cash Receipt",
        description: "Payment received in cash",
      },
      {
        code: "BR",
        prefixFor: "BANK_RECEIPT",
        title: "Bank Receipt",
        description: "Payment received through bank",
      },
    ],
  },
  {
    title: "Purchase & Stock",
    icon: Boxes,
    items: [
      {
        code: "PUR",
        prefixFor: "PURCHASE",
        title: "Purchase",
        description: "Tractor purchase bill",
      },
      {
        code: "ACP",
        prefixFor: "ACCESSORIES_PURCHASE",
        title: "Accessories Purchase",
        description: "Accessories purchase bill",
      },
      {
        code: "SP",
        prefixFor: "SPARE_PARTS_PURCHASE",
        title: "Spare Parts Purchase",
        description: "Spare parts purchase bill",
      },
      {
        code: "IMP",
        prefixFor: "IMPLEMENT_PURCHASE",
        title: "Implement Purchase",
        description: "Implement purchase bill",
      },
      {
        code: "VST",
        prefixFor: "VEHICLE_STOCK_TRANSFER",
        title: "Vehicle Stock Transfer",
        description: "Vehicle stock transferred between branches",
      },
    ],
  },
  {
    title: "Sales & Quotation",
    icon: FileText,
    items: [
      {
        code: "QUO",
        prefixFor: "QUOTATION",
        title: "Quotation",
        description: "Tractor quotation number",
      },
      {
        code: "IQUO",
        prefixFor: "IMPLEMENT_QUOTATION",
        title: "Implement Quotation",
        description: "Implement quotation number",
      },
      {
        code: "INV",
        prefixFor: "ACCESSORIES_INVOICE",
        title: "Accessories Invoice",
        description: "Accessories sale invoice",
      },
      {
        code: "VEH",
        prefixFor: "VEHICLE",
        title: "Vehicle",
        description: "Vehicle entry number",
      },
      {
        code: "LEAD",
        prefixFor: "LEAD",
        title: "Lead",
        description: "Customer lead number",
      },
      {
        code: "JC",
        prefixFor: "JOBCARD",
        title: "Job Card",
        description: "Service job card number",
      },
      {
        code: "CUS",
        prefixFor: "CUSTOMER",
        title: "Customer",
        description: "Customer account number",
      },
    ],
  },
  {
    title: "Others",
    icon: Shapes,
    items: [
      {
        code: "CON",
        prefixFor: "CONTRA",
        title: "Contra",
        description: "Cash deposit, withdrawal and bank transfer",
      },
    ],
  },
];

export default function VoucherReference() {
  const [search, setSearch] = useState("");

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return GROUPS;

    return GROUPS.map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          item.code.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.prefixFor.toLowerCase().includes(q),
      ),
    })).filter((group) => group.items.length > 0);
  }, [search]);

  return (
    <div className="p-4 md:p-6">
      <div className="dark:border-dark-600 dark:bg-dark-800 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {/* Header */}
        <div className="bg-primary-600 dark:bg-primary-700 px-5 py-4">
          <h1 className="text-lg font-semibold text-white">
            Voucher Code Reference
          </h1>
          <p className="mt-0.5 text-xs text-white/80">
            Full meaning of all short codes used in the ledger
          </p>
        </div>

        <div className="space-y-6 p-5">
          {/* Search */}
          <div className="relative w-full max-w-md">
            <Search className="absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search code or name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="dark:border-dark-500 dark:bg-dark-700 focus:border-primary-500 focus:ring-primary-500 w-full rounded-lg border border-gray-300 bg-white py-2.5 pr-4 pl-10 text-sm outline-none focus:ring-1"
            />
          </div>

          {/* Groups */}
          {filteredGroups.map((group) => {
            const Icon = group.icon;
            return (
              <section key={group.title}>
                <div className="text-primary-600 dark:text-primary-400 mb-3 flex items-center gap-2 text-sm font-semibold">
                  <Icon className="size-4" />
                  {group.title}
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {group.items.map((item) => (
                    <div
                      key={item.prefixFor}
                      className="dark:border-dark-500 dark:bg-dark-700/60 hover:border-primary-300 dark:hover:border-primary-500 flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 transition-colors"
                    >
                      <span className="bg-primary-100 text-primary-700 dark:bg-primary-500/20 dark:text-primary-300 inline-flex min-w-12 shrink-0 items-center justify-center rounded-md px-2 py-1.5 text-xs font-bold">
                        {item.code}
                      </span>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}

          {filteredGroups.length === 0 && (
            <p className="py-10 text-center text-sm text-gray-400 dark:text-gray-500">
              No voucher codes found
            </p>
          )}
        </div>
      </div>
    </div>
  );
}