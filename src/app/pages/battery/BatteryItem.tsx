// Import Dependencies
import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
  Menu,
  MenuButton,
  MenuItems,
  MenuItem,
} from "@headlessui/react";
import { Fragment, useState, useEffect } from "react";
import { useForm, useWatch, Controller } from "react-hook-form";
import {
  XMarkIcon,
  PencilSquareIcon,
  TrashIcon,
  FunnelIcon,
  EllipsisHorizontalIcon,
  MagnifyingGlassIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import { Row, Table as TanstackTable } from "@tanstack/react-table";
import apiHelper from "@/utils/apiHelper";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { RiFileExcel2Fill, RiFilePdfFill } from "react-icons/ri";
import { Combobox } from "@/components/shared/form/Combobox";

// Local Imports
import { Button, Checkbox, Input } from "@/components/ui";
import { Table, THead, TBody, Tr, Th, Td } from "@/components/ui/Table";
import { Listbox } from "@/components/shared/form/StyledListbox";

// ---------- Static Dropdown Options (from image 2) ----------
const BATTERY_TYPES = [
  { id: "Starter Battery", name: "Starter Battery" },
  { id: "Traction Battery", name: "Traction Battery" },
  { id: "Auxiliary Battery", name: "Auxiliary Battery" },
  { id: "Inverter Battery", name: "Inverter Battery" },
  { id: "Industrial Battery", name: "Industrial Battery" },
  { id: "Deep Cycle Battery", name: "Deep Cycle Battery" },
];

const BATTERY_TECHNOLOGIES = [
  { id: "Lead Acid", name: "Lead Acid" },
  { id: "Lithium-ion", name: "Lithium-ion" },
  { id: "LiFePO4 (LFP)", name: "LiFePO4 (LFP)" },
  { id: "AGM", name: "AGM" },
  { id: "GEL", name: "GEL" },
  { id: "EFB", name: "EFB" },
  { id: "Tubular", name: "Tubular" },
];

const APPLICATION_TYPES = [
  { id: "Two Wheeler", name: "Two Wheeler" },
  { id: "Four Wheeler", name: "Four Wheeler" },
  { id: "Three Wheeler", name: "Three Wheeler" },
  { id: "Tractor", name: "Tractor" },
  { id: "Commercial Vehicle", name: "Commercial Vehicle" },
  { id: "Electric Vehicle", name: "Electric Vehicle" },
  { id: "Industrial Equipment", name: "Industrial Equipment" },
];

const VOLTAGES = [
  { id: "6V", name: "6V" },
  { id: "12V", name: "12V" },
  { id: "24V", name: "24V" },
  { id: "36V", name: "36V" },
  { id: "48V", name: "48V" },
  { id: "60V", name: "60V" },
  { id: "72V", name: "72V" },
  { id: "Other / Custom", name: "Other / Custom" },
];

const TERMINAL_POSITIONS = [
  { id: "Left Positive", name: "Left Positive" },
  { id: "Right Positive", name: "Right Positive" },
  { id: "Top Terminal", name: "Top Terminal" },
  { id: "Side Terminal", name: "Side Terminal" },
  { id: "Other", name: "Other" },
];

const UNITS = [
  { id: "PCS", name: "PCS" },
  { id: "NOS", name: "NOS" },
  { id: "BOX", name: "BOX" },
  { id: "SET", name: "SET" },
];

const TAX_SLABS = [
  { id: "0", name: "0%" },
  { id: "6", name: "6%" },
  { id: "12", name: "12%" },
  { id: "18", name: "18%" },
  { id: "24", name: "24%" },
];

const STATUS_OPTIONS = [
  { id: "ACTIVE", name: "Active" },
  { id: "INACTIVE", name: "Inactive" },
];

const STATUS_FILTER_OPTIONS = [
  { id: "All", name: "All" },
  { id: "ACTIVE", name: "Active" },
  { id: "INACTIVE", name: "Inactive" },
];

const entriesOptions = [
  { id: 10, name: "10" },
  { id: 20, name: "20" },
  { id: 30, name: "30" },
  { id: 40, name: "40" },
  { id: 50, name: "50" },
  { id: 100, name: "100" },
];

type BatteryBrandOption = {
  id: number;
  name: string;
};

type BatteryItem = {
  id: number;
  batteryName: string;
  itemCode: string;
  shortName?: string | null;
  brandId: number;
  batteryBrand?: { id: number; brandName: string } | string;
  batteryModel?: string | null;
  applicationType: string;
  batteryType: string;
  technology: string;
  voltage: string;
  capacityAh?: number | null;
  cca?: number | null;
  terminalPosition?: string | null;
  hsnCode?: string | null;
  unit: string;
  taxSlab: number;
  purchasePrice: number;
  salesPrice: number;
  mrp: number;
  openingStock: number;
  minimumStock: number;
  barCode?: string | null;
  warrantyMonths?: number | null;
  proRataMonths?: number | null;
  vehicleVariant?: string | null;
  status: string;
  createdAt: string;
};

type FormValues = {
  batteryName: string;
  itemCode: string;
  shortName: string;
  brandId: string;
  batteryModel: string;
  applicationType: string;
  batteryType: string;
  technology: string;
  voltage: string;
  capacityAh: string;
  cca: string;
  terminalPosition: string;
  hsnCode: string;
  unit: string;
  taxSlab: string;
  purchasePrice: string;
  salesPrice: string;
  mrp: string;
  openingStock: string;
  minimumStock: string;
  barCode: string;
  warrantyMonths: string;
  proRataMonths: string;
  vehicleVariant: string;
  status: string;
};

export function SelectHeader({ table }: { table: TanstackTable<any> }) {
  return (
    <div className="flex items-center justify-center">
      <Checkbox
        className="size-4.5"
        color="error"
        checked={table.getIsAllRowsSelected()}
        indeterminate={table.getIsSomeRowsSelected()}
        onChange={table.getToggleAllRowsSelectedHandler()}
      />
    </div>
  );
}

export function SelectCell({ row }: { row: Row<any> }) {
  return (
    <div className="flex items-center justify-center">
      <Checkbox
        className="size-4.5"
        checked={row.getIsSelected()}
        disabled={!row.getCanSelect()}
        indeterminate={row.getIsSomeSelected()}
        onChange={row.getToggleSelectedHandler()}
      />
    </div>
  );
}

export default function BatteryItemPage() {
  const [showDrawer, setShowDrawer] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [items, setItems] = useState<BatteryItem[]>([]);
  const [brands, setBrands] = useState<BatteryBrandOption[]>([]);

  const [search, setSearch] = useState("");
  const [selectedStatusFilter, setSelectedStatusFilter] =
    useState<string>("All");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [showFilterBar, setShowFilterBar] = useState(false);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmState, setConfirmState] = useState<
    "pending" | "success" | "error"
  >("pending");
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [isBulkDelete, setIsBulkDelete] = useState(false);

  useEffect(() => {
    getBatteryItems();
    getActiveBrands();
  }, []);

  const getActiveBrands = async () => {
    try {
      const response = await apiHelper.get("/battery-brands/active");
      const raw =
        response?.data && Array.isArray(response.data)
          ? response.data
          : Array.isArray(response)
            ? response
            : [];

      const mapped: BatteryBrandOption[] = raw.map((b: any) => ({
        id: b.id,
        name: b.brandName || b.name || "Unknown",
      }));
      setBrands(mapped);
    } catch (err) {
      console.error("Failed to load brands:", err);
    }
  };

  const getBatteryItems = async () => {
    try {
      setLoading(true);
      const response = await apiHelper.get("/battery-items");
      const raw =
        response?.data && Array.isArray(response.data)
          ? response.data
          : Array.isArray(response)
            ? response
            : [];

      const mapped = raw.map((item: any) => ({
        ...item,
        id: item.id || item._id,
        createdAt: item.createdAt
          ? new Date(item.createdAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })
          : "",
      }));

      setItems(mapped);
    } catch (err) {
      console.error(err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      batteryName: "",
      itemCode: "",
      shortName: "",
      brandId: "",
      batteryModel: "",
      applicationType: "",
      batteryType: "",
      technology: "",
      voltage: "",
      capacityAh: "",
      cca: "",
      terminalPosition: "",
      hsnCode: "",
      unit: "PCS",
      taxSlab: "0",
      purchasePrice: "0",
      salesPrice: "0",
      mrp: "0",
      openingStock: "0",
      minimumStock: "0",
      barCode: "",
      warrantyMonths: "",
      proRataMonths: "",
      vehicleVariant: "",
      status: "ACTIVE",
    },
  });

  const watched = useWatch({ control });

  const handleOpenAddDrawer = () => {
    setEditId(null);
    reset({
      batteryName: "",
      itemCode: "",
      shortName: "",
      brandId: "",
      batteryModel: "",
      applicationType: "",
      batteryType: "",
      technology: "",
      voltage: "",
      capacityAh: "",
      cca: "",
      terminalPosition: "",
      hsnCode: "",
      unit: "PCS",
      taxSlab: "0",
      purchasePrice: "0",
      salesPrice: "0",
      mrp: "0",
      openingStock: "0",
      minimumStock: "0",
      barCode: "",
      warrantyMonths: "",
      proRataMonths: "",
      vehicleVariant: "",
      status: "ACTIVE",
    });
    setShowDrawer(true);
  };

  const handleOpenEditDrawer = (item: BatteryItem) => {
    setEditId(item.id);
    reset({
      batteryName: item.batteryName || "",
      itemCode: item.itemCode || "",
      shortName: item.shortName || "",
      brandId: String(item.brandId || ""),
      batteryModel: item.batteryModel || "",
      applicationType: item.applicationType || "",
      batteryType: item.batteryType || "",
      technology: item.technology || "",
      voltage: item.voltage || "",
      capacityAh: item.capacityAh != null ? String(item.capacityAh) : "",
      cca: item.cca != null ? String(item.cca) : "",
      terminalPosition: item.terminalPosition || "",
      hsnCode: item.hsnCode || "",
      unit: item.unit || "PCS",
      taxSlab: item.taxSlab != null ? String(item.taxSlab) : "0",
      purchasePrice:
        item.purchasePrice != null ? String(item.purchasePrice) : "0",
      salesPrice: item.salesPrice != null ? String(item.salesPrice) : "0",
      mrp: item.mrp != null ? String(item.mrp) : "0",
      openingStock: item.openingStock != null ? String(item.openingStock) : "0",
      minimumStock: item.minimumStock != null ? String(item.minimumStock) : "0",
      barCode: item.barCode || "",
      warrantyMonths:
        item.warrantyMonths != null ? String(item.warrantyMonths) : "",
      proRataMonths:
        item.proRataMonths != null ? String(item.proRataMonths) : "",
      vehicleVariant: item.vehicleVariant || "",
      status: item.status === "ACTIVE" ? "ACTIVE" : "INACTIVE",
    });
    setShowDrawer(true);
  };

  const handleDelete = (id: number) => {
    setDeleteTargetId(id);
    setIsBulkDelete(false);
    setConfirmState("pending");
    setShowConfirmModal(true);
  };

  const handleBulkDelete = () => {
    setIsBulkDelete(true);
    setConfirmState("pending");
    setShowConfirmModal(true);
  };

  const performDelete = async () => {
    setConfirmLoading(true);
    try {
      if (isBulkDelete) {
        await Promise.all(
          selectedIds.map((id) => apiHelper.delete(`/battery-items/${id}`)),
        );
        toast.success(`${selectedIds.length} battery items deleted!`);
        await getBatteryItems();
        setSelectedIds([]);
        setCurrentPage(1);
      } else {
        if (deleteTargetId === null) return;
        await apiHelper.delete(`/battery-items/${deleteTargetId}`);
        toast.success("Battery item deleted!");
        await getBatteryItems();
        setDeleteTargetId(null);
      }
      setConfirmState("success");
      setTimeout(() => setShowConfirmModal(false), 1500);
    } catch (error: any) {
      console.error("Delete failed:", error);
      setConfirmState("error");
      toast.error(
        error.response?.data?.message || "Failed to delete. Please try again.",
      );
    } finally {
      setConfirmLoading(false);
    }
  };

  const handleToggleStatus = async (item: BatteryItem) => {
    try {
      const newStatus = item.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      await apiHelper.put(`/battery-items/${item.id}`, { status: newStatus });
      await getBatteryItems();
    } catch (err) {
      console.error("Failed to toggle status:", err);
    }
  };

  const onFormSubmit = async (data: FormValues) => {
    try {
      if (!data.brandId) {
        toast.error("Please select a battery brand");
        return;
      }

      const payload = {
        batteryName: data.batteryName.trim(),
        itemCode: data.itemCode.trim(),
        shortName: data.shortName?.trim() || null,
        brandId: Number(data.brandId),
        batteryModel: data.batteryModel?.trim() || null,
        applicationType: data.applicationType,
        batteryType: data.batteryType,
        technology: data.technology,
        voltage: data.voltage,
        capacityAh: data.capacityAh ? Number(data.capacityAh) : null,
        cca: data.cca ? Number(data.cca) : null,
        terminalPosition: data.terminalPosition || null,
        hsnCode: data.hsnCode?.trim() || null,
        unit: data.unit || "PCS",
        taxSlab: data.taxSlab ? Number(data.taxSlab) : 0,
        purchasePrice: data.purchasePrice ? Number(data.purchasePrice) : 0,
        salesPrice: data.salesPrice ? Number(data.salesPrice) : 0,
        mrp: data.mrp ? Number(data.mrp) : 0,
        openingStock: data.openingStock ? Number(data.openingStock) : 0,
        minimumStock: data.minimumStock ? Number(data.minimumStock) : 0,
        barCode: data.barCode?.trim() || null,
        warrantyMonths: data.warrantyMonths
          ? Number(data.warrantyMonths)
          : null,
        proRataMonths: data.proRataMonths ? Number(data.proRataMonths) : null,
        vehicleVariant: data.vehicleVariant?.trim() || null,
        status: data.status,
      };

      if (editId !== null) {
        await apiHelper.put(`/battery-items/${editId}`, payload);
        toast.success("Battery item updated successfully!");
      } else {
        await apiHelper.post("/battery-items", payload);
        toast.success("Battery item created successfully!");
      }

      await getBatteryItems();
      setShowDrawer(false);
      reset();
    } catch (error: any) {
      console.error("Save battery item failed:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to save battery item. Please try again.",
      );
    }
  };

  const filteredData = items.filter((item) => {
    const matchesSearch =
      (item.batteryName || "").toLowerCase().includes(search.toLowerCase()) ||
      (item.itemCode || "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      selectedStatusFilter === "All" || item.status === selectedStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [filteredData, currentPage, totalPages]);

  const isAllPageSelected =
    currentItems.length > 0 &&
    currentItems.every((item) => selectedIds.includes(item.id));
  const isSomePageSelected =
    currentItems.some((item) => selectedIds.includes(item.id)) &&
    !isAllPageSelected;

  const generatedTableInstance = {
    getIsAllRowsSelected: () => isAllPageSelected,
    getIsSomeRowsSelected: () => isSomePageSelected,
    getToggleAllRowsSelectedHandler: () => (e: any) => {
      if (isAllPageSelected || !e.target.checked) {
        const pageIds = currentItems.map((item) => item.id);
        setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
      } else {
        const pageIds = currentItems.map((item) => item.id);
        setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
      }
    },
  } as unknown as TanstackTable<BatteryItem>;

  const getGeneratedRowInstance = (id: number) =>
    ({
      getIsSelected: () => selectedIds.includes(id),
      getCanSelect: () => true,
      getIsSomeSelected: () => false,
      getToggleSelectedHandler: () => () => {
        setSelectedIds((prev) =>
          prev.includes(id)
            ? prev.filter((selectedId) => selectedId !== id)
            : [...prev, id],
        );
      },
    }) as unknown as Row<BatteryItem>;

  const getPageNumbers = (
    current: number,
    total: number,
  ): (number | "...")[] => {
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    const pages: (number | "...")[] = [];
    if (current <= 4) {
      pages.push(1, 2, 3, 4, 5, "...", total);
    } else if (current >= total - 3) {
      pages.push(1, "...", total - 4, total - 3, total - 2, total - 1, total);
    } else {
      pages.push(1, "...", current - 1, current, current + 1, "...", total);
    }
    return pages;
  };

  return (
    <div className="relative min-h-screen space-y-6 p-4 pb-28 text-gray-900 md:p-6 dark:text-gray-100">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 md:text-2xl dark:text-white">
            Battery Master List
          </h1>
          <p className="dark:text-dark-300 mt-1 text-sm text-gray-500">
            Manage all battery items from here
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
          <button
            type="button"
            onClick={() => setShowFilterBar(!showFilterBar)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${
              showFilterBar
                ? "bg-primary-50 border-primary-200 text-primary-600 dark:bg-dark-600 dark:border-dark-500 dark:text-white"
                : "dark:bg-dark-800 dark:border-dark-500 dark:text-dark-200 border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            <FunnelIcon className="size-4.5" />
            <span className="hidden sm:inline">Filter</span>
          </button>

          <button
            type="button"
            className="dark:bg-dark-800 dark:border-dark-500 dark:text-dark-200 inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            <RiFileExcel2Fill className="text-lg text-green-500" />
          </button>

          <button
            type="button"
            className="dark:bg-dark-800 dark:border-dark-500 dark:text-dark-200 inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            <RiFilePdfFill className="text-lg text-red-500" />
          </button>

          <Button
            color="primary"
            onClick={handleOpenAddDrawer}
            className="ml-auto whitespace-nowrap"
          >
            Add Battery
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="relative w-full max-w-md">
        <MagnifyingGlassIcon className="absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search battery name or item code..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="dark:border-dark-500 dark:bg-dark-800 w-full rounded-lg border border-gray-300 bg-white py-2.5 pr-4 pl-10 text-sm outline-none"
        />
      </div>

      {/* Filter bar */}
      {showFilterBar && (
        <div className="dark:bg-dark-700 dark:border-dark-500 animate-in fade-in slide-in-from-top-2 rounded-xl border border-gray-200 bg-white p-4 transition-all duration-150">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <span className="dark:text-dark-200 text-sm font-medium text-gray-700">
                Status
              </span>
              <Listbox
                data={STATUS_FILTER_OPTIONS}
                value={
                  STATUS_FILTER_OPTIONS.find(
                    (o) => o.id === selectedStatusFilter,
                  ) || STATUS_FILTER_OPTIONS[0]
                }
                placeholder="All"
                onChange={(opt: any) => {
                  setSelectedStatusFilter(opt.id);
                  setCurrentPage(1);
                }}
                displayField="name"
              />
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="dark:bg-dark-800 dark:border-dark-700 rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <Table
            hoverable
            className="w-full min-w-[800px] text-left [&_.table-th]:font-semibold"
          >
            <THead className="dark:bg-dark-700/60 dark:border-dark-600 border-b border-gray-200 bg-gray-100">
              <Tr>
                <Th className="w-12 py-3.5 text-center">
                  <SelectHeader table={generatedTableInstance} />
                </Th>
                <Th className="w-16 py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  S.No
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Battery Name
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Item Code
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Brand
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Type
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Voltage
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  MRP
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Status
                </Th>
                <Th className="w-20 py-3.5 text-center text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Actions
                </Th>
              </Tr>
            </THead>

            <TBody className="dark:divide-dark-700 divide-y divide-gray-200">
              {currentItems.map((item, index) => {
                const isRowSelected = selectedIds.includes(item.id);
                const brandName =
                  typeof item.batteryBrand === "object" && item.batteryBrand
                    ? item.batteryBrand.brandName
                    : brands.find((b) => b.id === item.brandId)?.name || "N/A";

                return (
                  <Tr
                    key={item.id}
                    className={`${isRowSelected ? "dark:bg-dark-600/30 bg-gray-50/50" : ""} dark:hover:bg-dark-700/40 transition-colors hover:bg-gray-50/30`}
                  >
                    <Td className="py-4 text-center">
                      <SelectCell row={getGeneratedRowInstance(item.id)} />
                    </Td>
                    <Td className="py-4 font-medium text-gray-500">
                      {indexOfFirstItem + index + 1}
                    </Td>
                    <Td className="py-4 font-medium text-gray-900 dark:text-white">
                      {item.batteryName}
                    </Td>
                    <Td className="py-4 text-gray-600 dark:text-gray-300">
                      {item.itemCode}
                    </Td>
                    <Td className="py-4 text-gray-600 dark:text-gray-300">
                      {brandName}
                    </Td>
                    <Td className="py-4 text-gray-600 dark:text-gray-300">
                      {item.batteryType}
                    </Td>
                    <Td className="py-4 text-gray-600 dark:text-gray-300">
                      {item.voltage}
                    </Td>
                    <Td className="py-4 text-gray-600 dark:text-gray-300">
                      ₹{item.mrp}
                    </Td>
                    <Td className="py-4">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(item)}
                        className={`relative h-6 w-12 rounded-full transition-all ${
                          item.status === "ACTIVE"
                            ? "bg-primary-500"
                            : "dark:bg-dark-600 bg-gray-300"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                            item.status === "ACTIVE" ? "left-6.5" : "left-0.5"
                          }`}
                        />
                      </button>
                    </Td>
                    <Td className="py-4 text-center">
                      <Menu
                        as="div"
                        className="relative inline-block text-left"
                      >
                        <MenuButton className="dark:hover:bg-dark-600 dark:text-dark-200 inline-flex size-8 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100">
                          <EllipsisHorizontalIcon className="size-5" />
                        </MenuButton>
                        <Transition
                          as={Fragment}
                          enter="transition ease-out duration-100"
                          enterFrom="transform opacity-0 scale-95"
                          enterTo="transform opacity-100 scale-100"
                          leave="transition ease-in duration-75"
                          leaveFrom="transform opacity-100 scale-100"
                          leaveTo="transform opacity-0 scale-95"
                        >
                          <MenuItems
                            anchor="bottom end"
                            className="dark:bg-dark-800 dark:ring-dark-500 dark:border-dark-500 z-[100] w-36 rounded-lg border border-gray-100 bg-white p-1 shadow-lg ring-1 ring-black/5 [--anchor-gap:4px] focus:outline-none"
                          >
                            <MenuItem>
                              {({ active }) => (
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditDrawer(item)}
                                  className={`${
                                    active
                                      ? "dark:bg-dark-600 text-primary-600 bg-gray-50 dark:text-white"
                                      : "dark:text-dark-200 text-gray-700"
                                  } flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium`}
                                >
                                  <PencilSquareIcon className="size-4" />
                                  Edit
                                </button>
                              )}
                            </MenuItem>
                            <MenuItem>
                              {({ active }) => (
                                <button
                                  type="button"
                                  onClick={() => handleDelete(item.id)}
                                  className={`${
                                    active
                                      ? "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400"
                                      : "dark:text-dark-200 text-gray-700"
                                  } flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium`}
                                >
                                  <TrashIcon className="size-4" />
                                  Delete
                                </button>
                              )}
                            </MenuItem>
                          </MenuItems>
                        </Transition>
                      </Menu>
                    </Td>
                  </Tr>
                );
              })}

              {currentItems.length === 0 && (
                <Tr>
                  <Td
                    colSpan={10}
                    className="py-12 text-center text-gray-400 dark:text-gray-500"
                  >
                    No battery items found
                  </Td>
                </Tr>
              )}
            </TBody>
          </Table>
        </div>

        {/* Footer */}
        {totalItems > 0 && (
          <div className="dark:border-dark-700 dark:bg-dark-800 flex flex-col gap-4 rounded-b-xl border-t border-gray-200 bg-white px-4 py-4 md:flex-row md:items-center">
            <div className="order-1 flex items-center justify-center gap-2 text-sm text-gray-600 md:w-1/3 md:justify-start dark:text-gray-400">
              <span>Show</span>
              <div className="w-20">
                <Menu
                  as="div"
                  className="relative inline-block w-full text-left"
                >
                  <MenuButton className="dark:border-dark-600 dark:bg-dark-700 flex w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 shadow-sm focus:outline-none dark:text-gray-200">
                    <span>{itemsPerPage}</span>
                    <svg
                      className="ml-2 h-4 w-4"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </MenuButton>
                  <Transition
                    as={Fragment}
                    enter="transition ease-out duration-100"
                    enterFrom="transform opacity-0 scale-95"
                    enterTo="transform opacity-100 scale-100"
                    leave="transition ease-in duration-75"
                    leaveFrom="transform opacity-100 scale-100"
                    leaveTo="transform opacity-0 scale-95"
                  >
                    <MenuItems
                      anchor="bottom start"
                      className="dark:bg-dark-700 dark:border-dark-600 z-[200] w-20 space-y-0.5 rounded-lg border border-gray-200 bg-white p-1 shadow-xl ring-1 ring-black/5 [--anchor-gap:6px] focus:outline-none"
                    >
                      {entriesOptions.map((opt) => (
                        <MenuItem key={opt.id}>
                          {({ active }) => (
                            <button
                              type="button"
                              onClick={() => {
                                setItemsPerPage(opt.id);
                                setCurrentPage(1);
                              }}
                              className={`flex w-full items-center justify-between rounded-md px-3 py-1.5 text-sm font-medium ${
                                opt.id === itemsPerPage
                                  ? "bg-primary-500 text-white"
                                  : active
                                    ? "dark:bg-dark-600 bg-gray-100 text-gray-900 dark:text-white"
                                    : "text-gray-700 dark:text-gray-200"
                              }`}
                            >
                              {opt.name}
                            </button>
                          )}
                        </MenuItem>
                      ))}
                    </MenuItems>
                  </Transition>
                </Menu>
              </div>
              <span>entries</span>
            </div>

            <div className="order-2 flex justify-center md:w-1/3">
              <div className="dark:border-dark-700 dark:bg-dark-800 inline-flex items-center space-x-1 rounded-lg border border-gray-200 bg-white p-1 shadow-sm">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="dark:hover:bg-dark-700 inline-flex size-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 disabled:opacity-40 dark:text-gray-400"
                >
                  <ChevronLeftIcon className="size-4" />
                </button>
                {getPageNumbers(currentPage, totalPages).map((page, idx) =>
                  page === "..." ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="inline-flex size-8 items-center justify-center text-sm font-medium text-gray-400"
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`inline-flex size-8 items-center justify-center rounded-md text-sm font-medium transition-colors ${
                        page === currentPage
                          ? "bg-primary-500 text-white"
                          : "dark:hover:bg-dark-700 text-gray-600 hover:bg-gray-100 dark:text-gray-300"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="dark:hover:bg-dark-700 inline-flex size-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 disabled:opacity-40 dark:text-gray-400"
                >
                  <ChevronRightIcon className="size-4" />
                </button>
              </div>
            </div>

            <div className="order-3 flex min-w-0 items-center justify-center text-sm text-gray-500 select-none md:w-1/3 md:justify-end dark:text-gray-400">
              <span className="truncate">
                {totalItems === 0 ? 0 : indexOfFirstItem + 1} -{" "}
                {Math.min(indexOfLastItem, totalItems)} of {totalItems} entries
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bulk actions */}
      {selectedIds.length > 0 && (
        <div className="animate-in fade-in slide-in-from-bottom-4 fixed right-6 bottom-6 z-50 w-full max-w-xs px-2 duration-200">
          <div className="dark:border-dark-500 dark:bg-dark-700/95 flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white/95 p-4 shadow-xl backdrop-blur">
            <div className="dark:text-dark-200 text-sm font-medium text-gray-600">
              Selected{" "}
              <span className="font-semibold text-gray-900 dark:text-white">
                {selectedIds.length}
              </span>{" "}
              items
            </div>
            <Button
              variant="filled"
              color="error"
              onClick={handleBulkDelete}
              className="flex items-center gap-1.5 px-3 py-1.5 shadow-sm"
            >
              <TrashIcon className="size-4" />
              <span className="text-xs font-semibold">Delete</span>
            </Button>
          </div>
        </div>
      )}

      {/* Drawer */}
      <Transition appear show={showDrawer} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-[100]"
          onClose={() => setShowDrawer(false)}
        >
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-900/50 backdrop-blur transition-opacity dark:bg-black/40" />
          </TransitionChild>

          <TransitionChild
            as={Fragment}
            enter="ease-out transform-gpu transition-transform duration-200"
            enterFrom="translate-x-full"
            enterTo="translate-x-0"
            leave="ease-in transform-gpu transition-transform duration-200"
            leaveFrom="translate-x-0"
            leaveTo="translate-x-full"
          >
            <DialogPanel className="dark:bg-dark-700 fixed top-0 right-0 flex h-full w-full max-w-6xl transform-gpu flex-col bg-white shadow-2xl transition-transform duration-200">
              <form
                onSubmit={handleSubmit(onFormSubmit)}
                className="flex h-full flex-col"
              >
                <div className="bg-primary-600 dark:bg-primary-700 flex items-center justify-between px-5 py-4">
                  <h2 className="text-lg font-semibold text-white">
                    {editId !== null ? "Edit Battery" : "Add Battery"}
                  </h2>
                  <Button
                    onClick={() => setShowDrawer(false)}
                    variant="flat"
                    isIcon
                    className="size-8 rounded-full text-white hover:bg-white/10 focus:bg-white/10"
                    type="button"
                  >
                    <XMarkIcon className="size-5" />
                  </Button>
                </div>

                <div className="grow space-y-6 overflow-y-auto p-5">
                  {/* 01 — Basic Information */}
                  <div className="space-y-3">
                    <h3 className="text-primary-600 dark:text-primary-400 text-sm font-semibold">
                      01 — Basic Information
                    </h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Battery Name <span className="text-red-500">*</span>
                        </label>
                        <Input
                          type="text"
                          placeholder="Enter Battery Name"
                          {...register("batteryName", {
                            required: "Battery name is required",
                          })}
                          error={
                            errors.batteryName && errors.batteryName.message
                          }
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Item Code <span className="text-red-500">*</span>
                        </label>
                        <Input
                          type="text"
                          placeholder="Enter Item Code"
                          {...register("itemCode", {
                            required: "Item code is required",
                          })}
                          error={errors.itemCode && errors.itemCode.message}
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Short Name
                        </label>
                        <Input
                          type="text"
                          placeholder="Enter Short Name"
                          {...register("shortName")}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Battery Brand <span className="text-red-500">*</span>
                        </label>
                        <Controller
                          control={control}
                          name="brandId"
                          rules={{ required: "Brand is required" }}
                          render={({ field }) => (
                            <Combobox
                              data={brands}
                              value={
                                brands.find(
                                  (b) => String(b.id) === String(field.value),
                                ) || null
                              }
                              displayField="name"
                              searchFields={["name"]}
                              placeholder="Select Brand"
                              onChange={(opt: any) =>
                                field.onChange(opt ? String(opt.id) : "")
                              }
                            />
                          )}
                        />
                        {errors.brandId && (
                          <p className="mt-1 text-xs text-red-500">
                            {errors.brandId.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Battery Model
                        </label>
                        <Input
                          type="text"
                          placeholder="Enter Model"
                          {...register("batteryModel")}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Application <span className="text-red-500">*</span>
                        </label>
                        <Controller
                          control={control}
                          name="applicationType"
                          render={({ field }) => (
                            <Listbox
                              data={APPLICATION_TYPES}
                              value={
                                APPLICATION_TYPES.find(
                                  (o) => o.id === field.value,
                                ) || null
                              }
                              displayField="name"
                              placeholder="Select Application"
                              onChange={(opt: any) =>
                                field.onChange(opt ? opt.id : "")
                              }
                            />
                          )}
                        />
                      </div>
                    </div>
                  </div>

                  {/* 02 — Technical Specifications */}
                  <div className="dark:border-dark-600 space-y-3 border-t border-gray-200 pt-4">
                    <h3 className="text-primary-600 dark:text-primary-400 text-sm font-semibold">
                      02 — Technical Specifications
                    </h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Battery Type <span className="text-red-500">*</span>
                        </label>
                        <Controller
                          control={control}
                          name="batteryType"
                          render={({ field }) => (
                            <Listbox
                              data={BATTERY_TYPES}
                              value={
                                BATTERY_TYPES.find(
                                  (o) => o.id === field.value,
                                ) || null
                              }
                              displayField="name"
                              placeholder="Select Type"
                              onChange={(opt: any) =>
                                field.onChange(opt ? opt.id : "")
                              }
                            />
                          )}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Technology <span className="text-red-500">*</span>
                        </label>
                        <Controller
                          control={control}
                          name="technology"
                          render={({ field }) => (
                            <Listbox
                              data={BATTERY_TECHNOLOGIES}
                              value={
                                BATTERY_TECHNOLOGIES.find(
                                  (o) => o.id === field.value,
                                ) || null
                              }
                              displayField="name"
                              placeholder="Select Technology"
                              onChange={(opt: any) =>
                                field.onChange(opt ? opt.id : "")
                              }
                            />
                          )}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Voltage <span className="text-red-500">*</span>
                        </label>
                        <Controller
                          control={control}
                          name="voltage"
                          render={({ field }) => (
                            <Listbox
                              data={VOLTAGES}
                              value={
                                VOLTAGES.find((o) => o.id === field.value) ||
                                null
                              }
                              displayField="name"
                              placeholder="Select Voltage"
                              onChange={(opt: any) =>
                                field.onChange(opt ? opt.id : "")
                              }
                            />
                          )}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Capacity (Ah) <span className="text-red-500">*</span>
                        </label>
                        <Input
                          type="number"
                          placeholder="Enter Capacity (Ah)"
                          {...register("capacityAh")}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          CCA
                        </label>
                        <Input
                          type="number"
                          placeholder="Enter CCA"
                          {...register("cca")}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Terminal Position
                        </label>
                        <Controller
                          control={control}
                          name="terminalPosition"
                          render={({ field }) => (
                            <Listbox
                              data={TERMINAL_POSITIONS}
                              value={
                                TERMINAL_POSITIONS.find(
                                  (o) => o.id === field.value,
                                ) || null
                              }
                              displayField="name"
                              placeholder="Enter Terminal Position"
                              onChange={(opt: any) =>
                                field.onChange(opt ? opt.id : "")
                              }
                            />
                          )}
                        />
                      </div>
                    </div>
                  </div>

                  {/* 03 — Tax & Pricing */}
                  <div className="dark:border-dark-600 space-y-3 border-t border-gray-200 pt-4">
                    <h3 className="text-primary-600 dark:text-primary-400 text-sm font-semibold">
                      03 — Tax & Pricing
                    </h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          HSN Code
                        </label>
                        <Input
                          type="text"
                          placeholder="Enter HSN Code"
                          {...register("hsnCode")}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Unit
                        </label>
                        <Controller
                          control={control}
                          name="unit"
                          render={({ field }) => (
                            <Listbox
                              data={UNITS}
                              value={
                                UNITS.find((o) => o.id === field.value) ||
                                UNITS[0]
                              }
                              displayField="name"
                              placeholder="Enter Unit"
                              onChange={(opt: any) =>
                                field.onChange(opt ? opt.id : "PCS")
                              }
                            />
                          )}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Tax Slab
                        </label>
                        <Controller
                          control={control}
                          name="taxSlab"
                          render={({ field }) => (
                            <Listbox
                              data={TAX_SLABS}
                              value={
                                TAX_SLABS.find((o) => o.id === field.value) ||
                                TAX_SLABS[0]
                              }
                              displayField="name"
                              placeholder="Enter Tax Slab"
                              onChange={(opt: any) =>
                                field.onChange(opt ? opt.id : "0")
                              }
                            />
                          )}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Purchase Price <span className="text-red-500">*</span>
                        </label>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="Enter Purchase Price"
                          {...register("purchasePrice")}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Sales Price <span className="text-red-500">*</span>
                        </label>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="Enter Sales Price"
                          {...register("salesPrice")}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          MRP
                        </label>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="Enter MRP"
                          {...register("mrp")}
                        />
                      </div>
                    </div>
                  </div>

                  {/* 04 — Inventory & Warranty */}
                  <div className="dark:border-dark-600 space-y-3 border-t border-gray-200 pt-4">
                    <h3 className="text-primary-600 dark:text-primary-400 text-sm font-semibold">
                      04 — Inventory & Warranty
                    </h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Opening Stock <span className="text-red-500">*</span>
                        </label>
                        <Input
                          type="number"
                          placeholder="Enter Opening Stock"
                          {...register("openingStock")}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Minimum Stock
                        </label>
                        <Input
                          type="number"
                          placeholder="Enter Minimum Stock"
                          {...register("minimumStock")}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Bar Code
                        </label>
                        <Input
                          type="text"
                          placeholder="Enter Bar Code"
                          {...register("barCode")}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Warranty (Months)
                        </label>
                        <Input
                          type="number"
                          placeholder="Enter Warranty (Months)"
                          {...register("warrantyMonths")}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Pro-Rata (Months)
                        </label>
                        <Input
                          type="number"
                          placeholder="Enter Pro-Rata (Months)"
                          {...register("proRataMonths")}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">
                          Vehicle Variant
                        </label>
                        <Input
                          type="text"
                          placeholder="Enter Vehicle Variant"
                          {...register("vehicleVariant")}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="dark:border-dark-600 border-t border-gray-200 pt-4">
                    <label className="mb-1.5 block text-sm font-medium">
                      Status
                    </label>
                    <Controller
                      control={control}
                      name="status"
                      render={({ field }) => (
                        <Listbox
                          data={STATUS_OPTIONS}
                          value={
                            STATUS_OPTIONS.find((o) => o.id === field.value) ||
                            STATUS_OPTIONS[0]
                          }
                          displayField="name"
                          placeholder="Select Status"
                          onChange={(opt: any) =>
                            field.onChange(opt ? opt.id : "ACTIVE")
                          }
                        />
                      )}
                    />
                  </div>
                </div>

                <div className="dark:border-dark-500 flex items-center justify-end gap-3 border-t border-gray-200 p-5">
                  <Button
                    variant="outlined"
                    color="neutral"
                    type="button"
                    onClick={() => setShowDrawer(false)}
                    className="h-10 w-28"
                  >
                    Cancel
                  </Button>
                  <Button color="primary" type="submit" className="h-10 w-28">
                    {editId !== null ? "Update" : "Save"}
                  </Button>
                </div>
              </form>
            </DialogPanel>
          </TransitionChild>
        </Dialog>
      </Transition>

      {/* Confirm Modal */}
      <ConfirmModal
        show={showConfirmModal}
        onClose={() => {
          setShowConfirmModal(false);
          setDeleteTargetId(null);
          setConfirmState("pending");
        }}
        onOk={performDelete}
        confirmLoading={confirmLoading}
        state={confirmState}
        messages={{
          pending: {
            Icon: ExclamationTriangleIcon,
            title: isBulkDelete
              ? "Delete Selected Battery Items?"
              : "Are you sure?",
            description: isBulkDelete
              ? `Are you sure you want to delete ${selectedIds.length} selected battery items?`
              : "Are you sure you want to delete this battery item?",
            actionText: isBulkDelete ? "Delete All" : "Delete",
          },
          success: {
            title: "Deleted Successfully",
            description: isBulkDelete
              ? `${selectedIds.length} battery items have been deleted.`
              : "The battery item has been deleted.",
            actionText: "Done",
          },
          error: {
            title: "Delete Failed",
            description: "Failed to delete. Please try again.",
            actionText: "Try Again",
          },
        }}
      />
    </div>
  );
}
