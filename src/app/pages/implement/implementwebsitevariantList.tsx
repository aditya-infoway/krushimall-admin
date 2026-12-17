// ImplementWebsiteVariantList.tsx — Implement Website Variant table
import { useEffect, useState } from "react";
import apiHelper from "@/utils/apiHelper";
import { useNavigate } from "react-router";
import {
  Transition,
  Menu,
  MenuButton,
  MenuItems,
  MenuItem,
} from "@headlessui/react";
import { Fragment } from "react";
import { RiFileExcel2Fill, RiFilePdfFill } from "react-icons/ri";
import {
  PencilSquareIcon,
  TrashIcon,
  FunnelIcon,
  EllipsisHorizontalIcon,
  MagnifyingGlassIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/shared/ConfirmModal";

// Local UI Imports
import { Button, Checkbox } from "@/components/ui";
import { Table, THead, TBody, Tr, Th, Td } from "@/components/ui/Table";
import { Combobox } from "@/components/shared/form/Combobox";
import { ArrowUpTrayIcon } from "@heroicons/react/24/outline"; // existing heroicons import me ArrowUpTrayIcon add kar do
import ImportImplementWebsiteVariantsModal from "./implement-website-varaint/components/ImportImplementWebsiteVariantsModal"; // apna path
// ----------------------------------------------------------------------
// ⚠️ Apne backend ke hisaab se yahin badlo
// ----------------------------------------------------------------------
const API = {
  list: "/equipmentVariant",
  category: "/implement-category",
  brand: "/implement-brand",
  model: "/implement-model",
  variant: "/implement-variant-master",
};

// ─── Types ─────────────────────────────────────────────────────────────
type ImplementWebsiteVariantType = {


 id: number;
  categoryId?: number | null;
  brandId?: number | null;
  modelId?: number | null;
  variantId?: number | null;

  categoryName?: string | null;
  brandName?: string | null;
  modelName?: string | null;
  variantName?: string | null;
  implementType?: string;
  displayName?: string;
  productCode?: string;
  skuCode?: string;
  launchYear?: string;
  country?: string;
  implementStatus?: string;
  powerSource?: string;
  variantCode?: string;
  isUpcoming?: boolean;
  status?: string;
  createdAt?: string;
};

const entriesOptions = [
  { id: 10, name: "10" },
  { id: 20, name: "20" },
  { id: 30, name: "30" },
  { id: 50, name: "50" },
  { id: 100, name: "100" },
];

type FilterOption = {
  id: string;
  name: string;
  categoryId?: string;
  brandId?: string;
  modelId?: string;
};

export default function ImplementWebsiteVariantList() {
  const navigate = useNavigate();

  const [variants, setVariants] = useState<ImplementWebsiteVariantType[]>([]);
  const [loading, setLoading] = useState(false);
const [showImport, setShowImport] = useState(false);
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Search & filters
  const [search, setSearch] = useState("");
  const [showFilterBar, setShowFilterBar] = useState(false);

  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("All");
  const [selectedBrandFilter, setSelectedBrandFilter] = useState("All");
  const [selectedModelFilter, setSelectedModelFilter] = useState("All");
  const [selectedVariantFilter, setSelectedVariantFilter] = useState("All");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("All");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState("All");

  // Confirm modal
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmState, setConfirmState] = useState<
    "pending" | "success" | "error"
  >("pending");
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [isBulkDelete, setIsBulkDelete] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Masters
  const [categories, setCategories] = useState<FilterOption[]>([]);
  const [brands, setBrands] = useState<FilterOption[]>([]);
  const [models, setModels] = useState<FilterOption[]>([]);
  const [variantMasters, setVariantMasters] = useState<FilterOption[]>([]);

  // ─── Masters load ────────────────────────────────────────────────────
  const getCategories = async () => {
    try {
      const res = await apiHelper.get(API.category);
      const data = res?.data?.data || res?.data || res;
      setCategories(
        (Array.isArray(data) ? data : []).map((item: any) => ({
          id: String(item.id),
          name: item.categoryName,
        })),
      );
    } catch {
      setCategories([]);
    }
  };

  const getBrands = async () => {
    try {
      const res = await apiHelper.get(API.brand);
      const data = res?.data?.data || res?.data || res;
      setBrands(
        (Array.isArray(data) ? data : []).map((item: any) => ({
          id: String(item.id),
          name: item.brandName,
          categoryId: String(item.categoryId),
        })),
      );
    } catch {
      setBrands([]);
    }
  };

  const getModels = async () => {
    try {
      const res = await apiHelper.get(API.model);
      const data = res?.data?.data || res?.data || res;
      setModels(
        (Array.isArray(data) ? data : []).map((item: any) => ({
          id: String(item.id),
          name: item.modelName,
          brandId: String(item.brandId),
        })),
      );
    } catch {
      setModels([]);
    }
  };

  const getVariants = async () => {
    try {
      const res = await apiHelper.get(API.variant);
      const data = res?.data?.data || res?.data || res;
      setVariantMasters(
        (Array.isArray(data) ? data : []).map((item: any) => ({
          id: String(item.id),
          name: item.variantName,
          modelId: String(item.modelId),
        })),
      );
    } catch {
      setVariantMasters([]);
    }
  };

  useEffect(() => {
    getCategories();
    getBrands();
    getModels();
    getVariants();
  }, []);

  // ─── Variants load ───────────────────────────────────────────────────
  const fetchVariants = async () => {
    try {
      setLoading(true);
      const res = await apiHelper.get(`${API.list}?hideVendorAdmin=true`);
      const data = res?.data?.data || res?.data || res;
      setVariants(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching implement website variants:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVariants();
  }, []);

  // ─── Filter options ──────────────────────────────────────────────────
  const categoryOptions = [
    { id: "All", name: "All Categories" },
    ...categories,
  ];

  const brandOptions = [
    { id: "All", name: "All Brands" },
    ...(selectedCategoryFilter === "All"
      ? []
      : brands
          .filter((b) => b.categoryId === selectedCategoryFilter)
          .map((b) => ({ id: b.id, name: b.name }))),
  ];

  const modelOptions = [
    { id: "All", name: "All Models" },
    ...(selectedBrandFilter === "All"
      ? []
      : models
          .filter((m) => m.brandId === selectedBrandFilter)
          .map((m) => ({ id: m.id, name: m.name }))),
  ];

  const variantFilterOptions = [
    { id: "All", name: "All Variants" },
    ...(selectedModelFilter === "All"
      ? []
      : variantMasters
          .filter((v) => v.modelId === selectedModelFilter)
          .map((v) => ({ id: v.id, name: v.name }))),
  ];

  const statusFilterOptions = [
    { id: "All", name: "All" },
    { id: "ACTIVE", name: "ACTIVE" },
    { id: "INACTIVE", name: "INACTIVE" },
  ];

  const typeFilterOptions = [
    { id: "All", name: "All Types" },
    { id: "thresher", name: "Thresher" },
    { id: "rotavator", name: "Rotavator" },
    { id: "sprayer", name: "Sprayer" },
    { id: "cultivator", name: "Cultivator" },
    { id: "seed_drill", name: "Seed Drill" },
    { id: "mb_plough", name: "MB Plough" },
    { id: "trolley", name: "Trolley" },
    { id: "trailer", name: "Trailer" },
    { id: "other", name: "Other" },
  ];

  // ─── Filter logic ────────────────────────────────────────────────────
  const filteredData = variants.filter((item) => {
    const q = search.toLowerCase();

 const matchesSearch =
  item.categoryName?.toLowerCase().includes(q) ||
  item.brandName?.toLowerCase().includes(q) ||
  item.modelName?.toLowerCase().includes(q) ||
  item.variantName?.toLowerCase().includes(q) ||
  item.displayName?.toLowerCase().includes(q) ||
  item.productCode?.toLowerCase().includes(q) ||
  item.skuCode?.toLowerCase().includes(q) ||
  item.variantCode?.toLowerCase().includes(q) ||
  item.implementType?.toLowerCase().includes(q);

const matchesCategory =
  selectedCategoryFilter === "All" ||
  String(item.categoryId) === selectedCategoryFilter;

const matchesBrand =
  selectedBrandFilter === "All" ||
  String(item.brandId) === selectedBrandFilter;

const matchesModel =
  selectedModelFilter === "All" ||
  String(item.modelId) === selectedModelFilter;

const matchesVariant =
  selectedVariantFilter === "All" ||
  String(item.variantId) === selectedVariantFilter;

    const matchesStatus =
      selectedStatusFilter === "All" ||
      String(item.status) === selectedStatusFilter;

    const matchesType =
      selectedTypeFilter === "All" ||
      String(item.implementType) === selectedTypeFilter;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesBrand &&
      matchesModel &&
      matchesVariant &&
      matchesStatus &&
      matchesType
    );
  });

  // ─── Pagination ──────────────────────────────────────────────────────
  const totalItems = filteredData.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);

  // ─── Selection ───────────────────────────────────────────────────────
  const isAllPageSelected =
    currentItems.length > 0 &&
    currentItems.every((item) => selectedIds.includes(item.id));

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const pageIds = currentItems.map((item) => item.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    } else {
      const pageIds = currentItems.map((item) => item.id);
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    }
  };

  const handleSelectRow = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((selectedId) => selectedId !== id)
        : [...prev, id],
    );
  };

  // ─── CRUD handlers ───────────────────────────────────────────────────
  const handleEdit = (item: ImplementWebsiteVariantType) => {
    navigate(`/implement/implement-website-varaint/create?id=${item.id}`);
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
        await apiHelper.post(`${API.list}/bulk-delete`, {
          ids: selectedIds,
        });
        toast.success(
          `${selectedIds.length} implement website variants deleted successfully!`,
        );
        await fetchVariants();
        setSelectedIds([]);
        setCurrentPage(1);
        setConfirmState("success");
      } else {
        if (deleteTargetId === null) return;
        await apiHelper.delete(`${API.list}/${deleteTargetId}`);
        toast.success("Implement website variant deleted successfully!");
        await fetchVariants();
        setSelectedIds((prev) => prev.filter((id) => id !== deleteTargetId));
        setDeleteTargetId(null);
        setConfirmState("success");
      }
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

  const handleToggleStatus = async (id: number) => {
    try {
      setVariants((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status: item.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
              }
            : item,
        ),
      );
      await apiHelper.patch(`${API.list}/${id}/toggle-status`);
    } catch (error) {
      console.error("Toggle failed:", error);
      fetchVariants();
    }
  };

  // Smart pagination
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
      {/* Toolbar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 md:text-2xl dark:text-white">
            Implement Website Variant List
          </h1>
          <p className="dark:text-dark-300 mt-1 text-sm text-gray-500">
            Manage all implement website variants from here
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 md:flex-nowrap">
          <div className="flex items-center gap-2">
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
  onClick={() => setShowImport(true)}
  className="dark:bg-dark-800 dark:border-dark-500 dark:text-dark-200 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
  title="Import"
>
  <ArrowUpTrayIcon className="size-4.5" />
  <span className="hidden sm:inline">Import</span>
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
          </div>

          <Button
            color="primary"
            onClick={() =>
              navigate("/implement/implement-website-varaint/create")
            }
            className="whitespace-nowrap"
          >
            Add Implement Website Variant
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="relative w-full max-w-md">
        <MagnifyingGlassIcon className="absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search display name, category, brand, model, variant..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="dark:border-dark-500 dark:bg-dark-800 w-full rounded-lg border border-gray-300 bg-white py-2.5 pr-4 pl-10 text-sm outline-none"
        />
      </div>

      {/* Filters */}
      {showFilterBar && (
        <div className="dark:bg-dark-700 dark:border-dark-500 animate-in fade-in slide-in-from-top-2 rounded-xl border border-gray-200 bg-white p-4 transition-all duration-150">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
            <div className="flex flex-col gap-1">
              <span className="dark:text-dark-200 text-sm font-medium text-gray-700">
                Category
              </span>
              <Combobox
                data={categoryOptions}
                value={
                  categoryOptions.find(
                    (opt) => opt.id === selectedCategoryFilter,
                  ) || categoryOptions[0]
                }
                onChange={(opt: any) => {
                  setSelectedCategoryFilter(opt.id);
                  setSelectedBrandFilter("All");
                  setSelectedModelFilter("All");
                  setSelectedVariantFilter("All");
                  setCurrentPage(1);
                }}
                displayField="name"
              />
            </div>

            <div className="flex flex-col gap-1">
              <span className="dark:text-dark-200 text-sm font-medium text-gray-700">
                Brand
              </span>
              <Combobox
                data={brandOptions}
                value={
                  brandOptions.find((opt) => opt.id === selectedBrandFilter) ||
                  brandOptions[0]
                }
                onChange={(opt: any) => {
                  setSelectedBrandFilter(opt.id);
                  setSelectedModelFilter("All");
                  setSelectedVariantFilter("All");
                  setCurrentPage(1);
                }}
                displayField="name"
              />
            </div>

            <div className="flex flex-col gap-1">
              <span className="dark:text-dark-200 text-sm font-medium text-gray-700">
                Model
              </span>
              <Combobox
                data={modelOptions}
                value={
                  modelOptions.find((opt) => opt.id === selectedModelFilter) ||
                  modelOptions[0]
                }
                onChange={(opt: any) => {
                  setSelectedModelFilter(opt.id);
                  setSelectedVariantFilter("All");
                  setCurrentPage(1);
                }}
                displayField="name"
              />
            </div>

            <div className="flex flex-col gap-1">
              <span className="dark:text-dark-200 text-sm font-medium text-gray-700">
                Variant
              </span>
              <Combobox
                data={variantFilterOptions}
                value={
                  variantFilterOptions.find(
                    (opt) => opt.id === selectedVariantFilter,
                  ) || variantFilterOptions[0]
                }
                onChange={(opt: any) => {
                  setSelectedVariantFilter(opt.id);
                  setCurrentPage(1);
                }}
                displayField="name"
              />
            </div>

            <div className="flex flex-col gap-1">
              <span className="dark:text-dark-200 text-sm font-medium text-gray-700">
                Type
              </span>
              <Combobox
                data={typeFilterOptions}
                value={
                  typeFilterOptions.find(
                    (opt) => opt.id === selectedTypeFilter,
                  ) || typeFilterOptions[0]
                }
                onChange={(opt: any) => {
                  setSelectedTypeFilter(opt.id);
                  setCurrentPage(1);
                }}
                displayField="name"
              />
            </div>

            <div className="flex flex-col gap-1">
              <span className="dark:text-dark-200 text-sm font-medium text-gray-700">
                Status
              </span>
              <Combobox
                data={statusFilterOptions}
                value={
                  statusFilterOptions.find(
                    (opt) => opt.id === selectedStatusFilter,
                  ) || statusFilterOptions[0]
                }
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
            className="w-full min-w-200 text-left [&_.table-th]:font-semibold"
          >
            <THead className="dark:bg-dark-700/60 dark:border-dark-600 border-b border-gray-200 bg-gray-100">
              <Tr>
                <Th className="w-12 py-3.5 text-center">
                  <Checkbox
                    className="size-4.5"
                    checked={isAllPageSelected}
                    onChange={(e: any) => handleSelectAll(e.target.checked)}
                  />
                </Th>
                <Th className="w-16 py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  S.No
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Category
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Brand
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Model
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Variant
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Implement Type
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Display Name
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Product Code
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Power Source
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Status
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Created
                </Th>
                <Th className="w-20 py-3.5 text-center text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Actions
                </Th>
              </Tr>
            </THead>

            <TBody className="dark:divide-dark-700 divide-y divide-gray-200">
              {loading && (
                <Tr>
                  <Td
                    colSpan={13}
                    className="py-12 text-center text-gray-400 dark:text-gray-500"
                  >
                    Loading...
                  </Td>
                </Tr>
              )}

              {!loading &&
                currentItems.map((item, index) => {
                  const isRowSelected = selectedIds.includes(item.id);
                  return (
                    <Tr
                      key={item.id}
                      className={`${
                        isRowSelected ? "dark:bg-dark-600/30 bg-gray-50/50" : ""
                      } dark:hover:bg-dark-700/40 transition-colors hover:bg-gray-50/30`}
                    >
                      <Td className="py-4 text-center">
                        <Checkbox
                          className="size-4.5"
                          checked={isRowSelected}
                          onChange={() => handleSelectRow(item.id)}
                        />
                      </Td>
                      <Td className="py-4 font-medium text-gray-500">
                        {indexOfFirstItem + index + 1}
                      </Td>
                      <Td className="dark:text-dark-200 py-4 text-gray-600">
                        {item.categoryName || "-"}
                      </Td>
                      <Td className="dark:text-dark-200 py-4 text-gray-600">
                        {item.brandName || "-"}
                      </Td>
                      <Td className="dark:text-dark-200 py-4 text-gray-600">
                        {item.modelName || "-"}
                      </Td>
                      <Td className="dark:text-dark-200 py-4 text-gray-600">
                        {item.variantName || "-"}
                      </Td>
                      <Td className="dark:text-dark-200 py-4 text-gray-600">
                        {item.implementType || "-"}
                      </Td>
                      <Td className="py-4 font-medium text-gray-900 dark:text-gray-400">
                        {item.displayName || "-"}
                      </Td>
                      <Td className="dark:text-dark-200 py-4 text-gray-600">
                        {item.productCode || "-"}
                      </Td>
                      <Td className="dark:text-dark-200 py-4 text-gray-600">
                        {item.powerSource || "-"}
                      </Td>
                      <Td className="py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(item.id)}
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
                      <Td className="py-4 text-gray-500 dark:text-gray-400">
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString("en-IN")
                          : "-"}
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
                              className="dark:bg-dark-800 dark:ring-dark-500 dark:border-dark-500 z-100 w-36 rounded-lg border border-gray-100 bg-white p-1 shadow-lg ring-1 ring-black/5 [--anchor-gap:4px] focus:outline-none"
                            >
                              <MenuItem>
                                {({ active }) => (
                                  <button
                                    type="button"
                                    onClick={() => handleEdit(item)}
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

              {!loading && currentItems.length === 0 && (
                <Tr>
                  <Td
                    colSpan={13}
                    className="py-12 text-center text-gray-400 dark:text-gray-500"
                  >
                    No Implement Website Variant found
                  </Td>
                </Tr>
              )}
            </TBody>
          </Table>
        </div>

        {/* Footer */}
        {totalItems > 0 && (
          <div className="dark:border-dark-700 dark:bg-dark-800 flex flex-col gap-4 rounded-b-xl border-t border-gray-200 bg-white px-4 py-4 md:flex-row md:items-center">
            {/* Row limits */}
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
                      className="ml-2 h-4 w-4 transform transition-transform"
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
                      className="dark:bg-dark-700 dark:border-dark-600 z-200 w-20 space-y-0.5 rounded-lg border border-gray-200 bg-white p-1 shadow-xl ring-1 ring-black/5 [--anchor-gap:6px] focus:outline-none"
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
                              {opt.id === itemsPerPage && (
                                <svg
                                  className="h-4 w-4"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  strokeWidth={3}
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M5 13l4 4L19 7"
                                  />
                                </svg>
                              )}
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

            {/* Page Navigation */}
            <div className="order-2 flex justify-center md:w-1/3">
              <div className="dark:border-dark-700 dark:bg-dark-800 inline-flex items-center space-x-1 rounded-lg border border-gray-200 bg-white p-1 shadow-sm">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="dark:hover:bg-dark-700 inline-flex size-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent dark:text-gray-400"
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
                  className="dark:hover:bg-dark-700 inline-flex size-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent dark:text-gray-400"
                >
                  <ChevronRightIcon className="size-4" />
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="order-3 flex min-w-0 items-center justify-center text-sm text-gray-500 select-none md:w-1/3 md:justify-end dark:text-gray-400">
              <span className="truncate">
                {totalItems === 0 ? 0 : indexOfFirstItem + 1} -{" "}
                {Math.min(indexOfLastItem, totalItems)} of {totalItems} entries
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Floating Action Bar */}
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
<ImportImplementWebsiteVariantsModal
  open={showImport}
  onClose={() => setShowImport(false)}
  onImported={() => {
    fetchVariants();
    setCurrentPage(1);
  }}
/>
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
              ? "Delete Selected Implement Website Variants?"
              : "Are you sure?",
            description: isBulkDelete
              ? `Are you sure you want to delete ${selectedIds.length} selected implement website variants? This action cannot be undone.`
              : "Are you sure you want to delete this implement website variant? Once deleted, it cannot be restored.",
            actionText: isBulkDelete ? "Delete All" : "Delete",
          },
          success: {
            title: "Deleted Successfully",
            description: isBulkDelete
              ? `${selectedIds.length} implement website variants have been deleted.`
              : "The implement website variant has been deleted.",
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