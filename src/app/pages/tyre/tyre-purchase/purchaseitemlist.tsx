import React, { useMemo, useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  MagnifyingGlassIcon,
  DocumentArrowDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  // PlusIcon,
  EyeIcon,
  ArrowDownCircleIcon,
  XMarkIcon,
  CurrencyRupeeIcon,
} from "@heroicons/react/24/outline";
import { Table, THead, TBody, Tr, Th, Td } from "@/components/ui/Table";
import { Button, Checkbox, Input } from "@/components/ui";
import { Listbox } from "@/components/shared/form/StyledListbox";
import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import { Fragment } from "react";
import { DatePicker } from "@/components/shared/form/Datepicker";
import apiHelper from "@/utils/apiHelper";
import { toast } from "sonner";

// ---------- Types ----------
export interface PurchaseItemRow {
  id: string;
  itemName: string;
  hsnCode: string;
  tyreType: string;
  construction: string;
  tyreSize: string;
  tyreWidth: string;
  aspectRatio: string;
  rimDiameter: string;
  plyRating: string;
  loadIndex: string;
  speedRating: string;
  tyrePosition: string;
  treadPattern: string;
  vehicleVariant: string;
  warrantyMonths: string;
  warrantyKm: string;
  serialNo: string;
  quantity: number;
  perRate: number;
  gstPercent: number;
  amount: number;
  status: "Pending" | "Inward" | "Completed";
  location?: string;
  grnNumber?: string;
  grnDate?: string;
  grnRecordDate?: string;
  createdBy?: string;
  createdType?: string;
}

export interface InwardDrawerData {
  serialNo: string;
  itemName: string;
  itemCode: string;
  location: string;
  grnNumber: string;
  grnDate: string;
  grnRecordDate: string;
}

interface TyrePurchaseItemListProps {
  rows?: PurchaseItemRow[];
  onAddItem?: () => void;
}

// ---------- Options ----------
const entriesOptions = [
  { id: 10, name: "10" },
  { id: 15, name: "15" },
  { id: 25, name: "25" },
  { id: 50, name: "50" },
  { id: 100, name: "100" },
];

const statusFilterOptions = [
  { id: "All", name: "All Statuses" },
  { id: "Pending", name: "Pending" },
  { id: "Inward", name: "Inward" },
  { id: "Completed", name: "Completed" },
];

const statusColors: Record<PurchaseItemRow["status"], string> = {
  Pending:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  Inward: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  Completed:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
};

const fmt = (n: number) =>
  n.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const columns = [
  "#",
  "Tyre Name",
  "HSN Code",
  "Tyre Type",
  "Construction",
  "Tyre Size",
  "Rim Diameter",
  "Ply Rating",
  "Load Index",
  "Speed Rating",
  "Position",
  "Tread Pattern",
  "Serial No.",
  "Warranty",
  "Warranty KM",
  "Quantity",
  "Per Rate",
  "GST%",
  "Amount",
  "Status",
  "Action",
  "CreatedBy",
  "CreatedType",
];

const TyrePurchaseItemList: React.FC<TyrePurchaseItemListProps> = ({
  onAddItem,
}) => {
  const { id } = useParams<{ id: string }>();
  const [search, setSearch] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("All");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState<PurchaseItemRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [isView, setIsView] = useState(false);

  // Drawer states
  const [showDrawer, setShowDrawer] = useState(false);
  const [selectedItem, setSelectedItem] = useState<PurchaseItemRow | null>(
    null,
  );
  const [errors, setErrors] = useState<any>({});
  // Inward form data
  const [inwardData, setInwardData] = useState<InwardDrawerData>({
    serialNo: "",
    itemName: "",
    itemCode: "",
    location: "",
    grnNumber: "",
    grnDate: "",
    grnRecordDate: "",
  });

  const navigate = useNavigate();
  const [showTransportModal, setShowTransportModal] = useState(false);

  const [transportData, setTransportData] = useState({
    transporterName: "",
    mobileNumber: "",
    vehicleNumber: "",
    driverName: "",
  });

  const [transportErrors, setTransportErrors] = useState<any>({});
  const [transportSaved, setTransportSaved] = useState(false);
  // Fetch purchase items
  useEffect(() => {
    if (id) {
      fetchPurchaseItems();
    }
  }, [id]);

  const fetchPurchaseItems = async () => {
    try {
      setLoading(true);

      const res = await apiHelper.get(`/tyre-purchases/${id}`);

      const purchase = res.data;
      setTransportSaved(purchase.transportSaved);

      setRows(
        purchase.items.map((item: any) => ({
          id: String(item.id),
          itemName: item.itemName,
          hsnCode: item.hsnCode || "",
          tyreType: item.tyreType || "",
          construction: item.construction || "",
          tyreSize: item.tyreSize || "",
          tyreWidth: item.tyreWidth || "",
          aspectRatio: item.aspectRatio || "",
          rimDiameter: item.rimDiameter || "",
          plyRating: item.plyRating || "",
          loadIndex: item.loadIndex || "",
          speedRating: item.speedRating || "",
          tyrePosition: item.tyrePosition || "",
          treadPattern: item.treadPattern || "",
          vehicleVariant: item.vehicleVariant || "",
          warrantyMonths:
            item.warrantyMonths != null ? String(item.warrantyMonths) : "",
          warrantyKm: item.warrantyKm != null ? String(item.warrantyKm) : "",
          serialNo: item.serialNo || "",
          quantity: Number(item.qty),
          perRate: Number(item.ratePer),
          gstPercent: Number(item.gstPercent),
          amount: Number(item.amount),
          status: item.status || "Pending",
          location: item.location || "",
          grnNumber: item.grnNumber || "",
          grnDate: item.grnDate || "",
          grnRecordDate: item.grnRecordDate || "",
          createdBy: item.createdBy || "",
          createdType: item.createdType || "",
        })),
      );
    } catch (error) {
      console.error("Failed to fetch purchase items:", error);
    } finally {
      setLoading(false);
    }
  };

  // Filter rows
  const filteredRows = useMemo(() => {
    let result = rows;

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((r) =>
        [
          r.itemName,
          r.hsnCode,
          r.tyreType,
          r.construction,
          r.tyreSize,
          r.serialNo,
          r.status,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q),
      );
    }

    if (selectedStatusFilter !== "All") {
      result = result.filter((r) => r.status === selectedStatusFilter);
    }

    return result;
  }, [rows, search, selectedStatusFilter]);

  const totalItems = filteredRows.length;
  const totalPages = Math.ceil(totalItems / rowsPerPage);
  const indexOfLastItem = currentPage * rowsPerPage;
  const indexOfFirstItem = indexOfLastItem - rowsPerPage;
  const currentItems = filteredRows.slice(indexOfFirstItem, indexOfLastItem);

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

  const handleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((selectedId) => selectedId !== id)
        : [...prev, id],
    );
  };

  const handleAddItem = () => {
    navigate(`/tyre/tyre-purchase/${id}/add-item`);
    if (onAddItem) onAddItem();
  };

  const handleInwardClick = async (item: PurchaseItemRow) => {
    setSelectedItem(item);
    setErrors({});
    setIsView(false);

    setInwardData({
      serialNo: item.serialNo || "",
      itemName: item.itemName || "",
      itemCode: "",
      location: item.location || "",
      grnNumber: item.grnNumber || "",
      grnDate: item.grnDate || "",
      grnRecordDate: item.grnRecordDate || "",
    });

    setShowDrawer(true);
  };

  const validateInward = () => {
    const newErrors: any = {};

    if (!inwardData.location.trim())
      newErrors.location = "Location is required";
    if (!inwardData.grnNumber.trim())
      newErrors.grnNumber = "GRN Number is required";
    if (!inwardData.grnDate) newErrors.grnDate = "GRN Date is required";
    if (!inwardData.grnRecordDate)
      newErrors.grnRecordDate = "GRN Record Date is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateTransport = () => {
    const errors: any = {};

    if (!transportData.transporterName.trim())
      errors.transporterName = "Transporter Name is required";
    if (!transportData.driverName.trim())
      errors.driverName = "Driver Name is required";
    if (!transportData.mobileNumber.trim())
      errors.mobileNumber = "Mobile Number is required";

    if (!transportData.vehicleNumber.trim())
      errors.vehicleNumber = "Vehicle Number is required";

    setTransportErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleTransportSave = async () => {
    if (!validateTransport()) return;
    try {
      await apiHelper.put(`/tyre-purchases/${id}/transport`, transportData);
      setTransportSaved(true);
      toast.success("Transport details saved successfully!");
      setShowTransportModal(false);
    } catch (error: any) {
      console.error(error);
      toast.error(
        error.response?.data?.message || "Failed to save transport details.",
      );
    }
  };

  const handleInwardSubmit = async () => {
    if (!validateInward()) return;
    try {
      await apiHelper.put(
        `/tyre-purchases/purchase-items/${selectedItem?.id}/inward`,
        inwardData,
      );
      toast.success("Inward details saved successfully!");
      await fetchPurchaseItems();
      setShowDrawer(false);
    } catch (error: any) {
      console.log(error);
      toast.error(
        error.response?.data?.message || "Failed to save inward details.",
      );
    }
  };

  const handleInwardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setInwardData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev: any) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleViewClick = (item: PurchaseItemRow) => {
    setSelectedItem(item);

    setInwardData({
      serialNo: item.serialNo || "",
      itemName: item.itemName || "",
      itemCode: "",
      location: item.location || "",
      grnNumber: item.grnNumber || "",
      grnDate: item.grnDate || "",
      grnRecordDate: item.grnRecordDate || "",
    });

    setIsView(true);
    setShowDrawer(true);
  };

  // FIXED: output format now matches the DatePicker's configured dateFormat "d-m-Y"
  const toLocalDateString = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${day}-${month}-${year}`; // e.g. "20-06-2026"
  };

  return (
    <div className="relative min-h-screen space-y-6 p-4 pb-28 text-gray-900 md:p-6 dark:text-gray-100">
      {/* Header */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 md:text-2xl dark:text-white">
            Tyre Purchase Item List
          </h1>
          <p className="dark:text-dark-300 mt-1 text-sm text-gray-500">
            Manage all purchase items from here
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Excel Button */}
          <button
            type="button"
            className="dark:bg-dark-800 dark:border-dark-500 dark:text-dark-200 inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            <DocumentArrowDownIcon className="size-4.5 text-gray-400" />
            Excel
          </button>

          {/* Back Button */}
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="bg-primary-500 hover:bg-primary-600 inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="size-4.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back
          </button>
          <button
            type="button"
            onClick={() => setShowTransportModal(true)}
            className="bg-primary-500 hover:bg-primary-600 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white"
          >
            Add Transport
          </button>
        </div>
      </div>
      {/* Search and Filter */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <MagnifyingGlassIcon className="absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by tyre, type, serial no..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="dark:border-dark-500 dark:bg-dark-800 w-full rounded-lg border border-gray-300 bg-white py-2.5 pr-4 pl-10 text-sm outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="dark:text-dark-200 text-sm font-medium text-gray-700">
            Status:
          </span>
          <Listbox
            data={statusFilterOptions}
            value={
              statusFilterOptions.find((o) => o.id === selectedStatusFilter) ||
              statusFilterOptions[0]
            }
            placeholder="All Statuses"
            onChange={(opt: any) => {
              setSelectedStatusFilter(opt.id);
              setCurrentPage(1);
            }}
            displayField="name"
          />
        </div>
      </div>
      {/* Table */}
      <div className="dark:bg-dark-800 dark:border-dark-700 rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <Table
            hoverable
            className="w-full min-w-350 text-left [&_.table-th]:font-semibold"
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
                  Tyre Name
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  HSN Code
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Tyre Type
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Construction
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Tyre Size
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Rim Diameter
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Ply Rating
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Load Index
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Speed Rating
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Position
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Tread Pattern
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Serial No.
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Warranty
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Warranty KM
                </Th>
                <Th className="py-3.5 text-right text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Quantity
                </Th>
                <Th className="py-3.5 text-right text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Per Rate
                </Th>
                <Th className="py-3.5 text-right text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  GST%
                </Th>
                <Th className="py-3.5 text-right text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  <div className="flex items-center justify-end gap-1">
                    Amount
                    <CurrencyRupeeIcon className="size-3.5" />
                  </div>
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Status
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Created By
                </Th>
                <Th className="w-20 py-3.5 text-center text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Created Type
                </Th>
                <Th className="w-20 py-3.5 text-center text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Inward
                </Th>
                <Th className="w-20 py-3.5 text-center text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  View
                </Th>
              </Tr>
            </THead>

            <TBody className="dark:divide-dark-700 divide-y divide-gray-200">
              {currentItems.map((item, index) => {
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
                    <Td className="py-4 font-medium">{item.itemName}</Td>
                    <Td className="py-4">{item.hsnCode}</Td>
                    <Td className="py-4">{item.tyreType}</Td>
                    <Td className="py-4">{item.construction}</Td>
                    <Td className="py-4">{item.tyreSize}</Td>
                    <Td className="py-4 font-mono text-sm">
                      {item.rimDiameter}
                    </Td>
                    <Td className="py-4">{item.plyRating}</Td>
                    <Td className="py-4">{item.loadIndex}</Td>
                    <Td className="py-4">{item.speedRating}</Td>
                    <Td className="py-4">{item.tyrePosition}</Td>
                    <Td className="py-4">{item.treadPattern}</Td>
                    <Td className="py-4 font-mono text-sm">
                      {item.serialNo || "-"}
                    </Td>
                    <Td className="py-4">{item.warrantyMonths}M</Td>
                    <Td className="py-4">{item.warrantyKm}KM</Td>{" "}
                    <Td className="py-4 text-right">{item.quantity}</Td>
                    <Td className="py-4 text-right">₹{fmt(item.perRate)}</Td>
                    <Td className="py-4 text-right">{item.gstPercent}%</Td>
                    <Td className="py-4 text-right font-bold text-blue-600 dark:text-blue-400">
                      ₹{fmt(item.amount)}
                    </Td>
                    <Td className="py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusColors[item.status]}`}
                      >
                        {item.status}
                      </span>
                    </Td>
                    <Td className="py-4 text-right">{item.createdBy}</Td>
                    <Td className="py-4 text-right">{item.createdType}</Td>
                    <Td className="py-4 text-center">
                      {item.status === "Pending" ? (
                        <button
                          disabled={!transportSaved}
                          onClick={() => handleInwardClick(item)}
                          title={
                            transportSaved
                              ? "Inward"
                              : "Please add transport first"
                          }
                          className={`${
                            transportSaved
                              ? "cursor-pointer text-green-500 hover:text-green-700"
                              : "cursor-not-allowed text-gray-400"
                          }`}
                        >
                          <ArrowDownCircleIcon className="size-5" />
                        </button>
                      ) : (
                        <button
                          disabled
                          title="Already Inward"
                          className="cursor-not-allowed text-gray-400"
                        >
                          <ArrowDownCircleIcon className="size-5" />
                        </button>
                      )}
                    </Td>
                    <Td className="py-4 text-center">
                      {["Inward", "Booked"].includes(item.status) ? (
                        <button
                          onClick={() => handleViewClick(item)}
                          title="View"
                          className="cursor-pointer text-blue-500 transition-colors hover:text-blue-700"
                        >
                          <EyeIcon className="size-5" />
                        </button>
                      ) : (
                        <button
                          disabled
                          title="View Disabled"
                          className="cursor-not-allowed text-gray-400"
                        >
                          <EyeIcon className="size-5" />
                        </button>
                      )}
                    </Td>
                  </Tr>
                );
              })}

              {currentItems.length === 0 && (
                <Tr>
                  <Td
                    colSpan={columns.length + 1}
                    className="py-12 text-center text-gray-400 dark:text-gray-500"
                  >
                    No purchase items found
                  </Td>
                </Tr>
              )}
            </TBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalItems > 0 && (
          <div className="dark:border-dark-700 dark:bg-dark-800 flex flex-col gap-4 rounded-b-xl border-t border-gray-200 bg-white px-4 py-4 md:flex-row md:items-center">
            <div className="order-1 flex items-center justify-center gap-2 text-sm text-gray-600 md:w-1/3 md:justify-start dark:text-gray-400">
              <span>Show</span>
              <Listbox
                data={entriesOptions}
                value={
                  entriesOptions.find((o) => o.id === rowsPerPage) ||
                  entriesOptions[0]
                }
                onChange={(opt: any) => {
                  setRowsPerPage(opt.id);
                  setCurrentPage(1);
                }}
                displayField="name"
                className="w-20"
              />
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
                  className="dark:hover:bg-dark-700 inline-flex size-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent dark:text-gray-400"
                >
                  <ChevronLeftIcon className="size-4" />
                </button>

                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let page;
                  if (totalPages <= 5) {
                    page = i + 1;
                  } else if (currentPage <= 3) {
                    page = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    page = totalPages - 4 + i;
                  } else {
                    page = currentPage - 2 + i;
                  }
                  return (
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
                  );
                })}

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

            <div className="order-3 flex items-center justify-center text-sm text-gray-500 select-none md:w-1/3 md:justify-end dark:text-gray-400">
              <span>
                {totalItems === 0 ? 0 : indexOfFirstItem + 1} -{" "}
                {Math.min(indexOfLastItem, totalItems)} of {totalItems} entries
              </span>
            </div>
          </div>
        )}
      </div>
      {/* Inward Drawer */}
      <Transition appear show={showTransportModal} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-100"
          onClose={() => setShowTransportModal(false)}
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
            <div className="fixed inset-0 bg-gray-900/50 backdrop-blur dark:bg-black/40" />
          </TransitionChild>

          <TransitionChild
            as={Fragment}
            enter="ease-out transform-gpu duration-200"
            enterFrom="translate-x-full"
            enterTo="translate-x-0"
            leave="ease-in transform-gpu duration-200"
            leaveFrom="translate-x-0"
            leaveTo="translate-x-full"
          >
            <DialogPanel className="dark:bg-dark-700 fixed top-0 right-0 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
              {/* Header */}
              <div className="bg-primary-600 dark:bg-primary-700 flex items-center justify-between px-4 py-3 sm:px-5 sm:py-4">
                <h2 className="text-base font-semibold text-white sm:text-lg">
                  Add Transport
                </h2>

                <Button
                  variant="flat"
                  isIcon
                  onClick={() => setShowTransportModal(false)}
                  className="size-8 rounded-full text-white hover:bg-white/10 hover:text-white focus:bg-white/10 active:bg-white/20"
                  type="button"
                >
                  <XMarkIcon className="size-5" />
                </Button>
              </div>

              {/* Body */}
              <div className="grow space-y-4 overflow-y-auto p-5">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Driver Name
                  </label>
                  <Input
                    value={transportData.driverName}
                    placeholder="Driver Name"
                    onChange={(e) =>
                      setTransportData({
                        ...transportData,
                        driverName: e.target.value,
                      })
                    }
                  />
                  {transportErrors.driverName && (
                    <p className="text-sm text-red-500">
                      {transportErrors.driverName}
                    </p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Transporter Name
                  </label>
                  <Input
                    value={transportData.transporterName}
                    placeholder="Transporter Name"
                    onChange={(e) =>
                      setTransportData({
                        ...transportData,
                        transporterName: e.target.value,
                      })
                    }
                  />
                  {transportErrors.transporterName && (
                    <p className="text-sm text-red-500">
                      {transportErrors.transporterName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Mobile Number
                  </label>
                  <Input
                    value={transportData.mobileNumber}
                    placeholder="Mobile Number"
                    onChange={(e) =>
                      setTransportData({
                        ...transportData,
                        mobileNumber: e.target.value,
                      })
                    }
                  />
                  {transportErrors.mobileNumber && (
                    <p className="text-sm text-red-500">
                      {transportErrors.mobileNumber}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Vehicle Number
                  </label>
                  <Input
                    value={transportData.vehicleNumber}
                    placeholder="Vehicle Number"
                    onChange={(e) =>
                      setTransportData({
                        ...transportData,
                        vehicleNumber: e.target.value,
                      })
                    }
                  />
                  {transportErrors.vehicleNumber && (
                    <p className="text-sm text-red-500">
                      {transportErrors.vehicleNumber}
                    </p>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="flex gap-3 border-t p-5">
                <Button
                  variant="outlined"
                  className="w-1/2"
                  onClick={() => setShowTransportModal(false)}
                >
                  Cancel
                </Button>

                <Button
                  color="primary"
                  className="w-1/2"
                  onClick={handleTransportSave}
                >
                  Save
                </Button>
              </div>
            </DialogPanel>
          </TransitionChild>
        </Dialog>
      </Transition>
      <Transition appear show={showDrawer} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-100"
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
            <DialogPanel className="dark:bg-dark-700 fixed top-0 right-0 flex h-full w-full max-w-4xl transform-gpu flex-col bg-white shadow-2xl transition-transform duration-200">
              {/* Header */}
              <div className="bg-primary-600 dark:bg-primary-700 flex items-center justify-between px-4 py-3 sm:px-5 sm:py-4">
                <h2 className="text-base font-semibold text-white sm:text-lg">
                  Inward Details
                </h2>
                <Button
                  onClick={() => setShowDrawer(false)}
                  variant="flat"
                  isIcon
                  className="size-8 rounded-full text-white hover:bg-white/10 hover:text-white focus:bg-white/10 active:bg-white/20"
                  type="button"
                >
                  <XMarkIcon className="size-5" />
                </Button>
              </div>

              {/* Content */}
              <div className="grow overflow-y-auto p-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Tyre Name
                    </label>
                    <Input type="text" value={inwardData.itemName} readOnly />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Serial No.
                    </label>
                    <Input type="text" value={inwardData.serialNo} readOnly />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Location
                    </label>
                    <Input
                      type="text"
                      readOnly={isView}
                      name="location"
                      value={inwardData.location}
                      onChange={handleInwardChange}
                      placeholder="Enter location"
                    />
                    {errors.location && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.location}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      GRN Number
                    </label>
                    <Input
                      type="text"
                      readOnly={isView}
                      name="grnNumber"
                      value={inwardData.grnNumber}
                      onChange={handleInwardChange}
                      placeholder="Enter GRN number"
                    />
                    {errors.grnNumber && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.grnNumber}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      GRN Date
                    </label>
                    <DatePicker
                      placeholder="Select GRN Date"
                      options={{ disableMobile: true }}
                      disabled={isView}
                      value={inwardData.grnDate}
                      onChange={(selectedDates: Date[]) => {
                        if (selectedDates && selectedDates.length > 0) {
                          const date = selectedDates[0];
                          const formattedDate =
                            date instanceof Date
                              ? toLocalDateString(date)
                              : date;
                          setInwardData({
                            ...inwardData,
                            grnDate: formattedDate as string,
                          });
                        }
                      }}
                    />
                    {errors.grnDate && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.grnDate}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      GRN Record Date
                    </label>
                    <DatePicker
                      placeholder="Select GRN Record Date"
                      options={{ disableMobile: true }}
                      value={inwardData.grnRecordDate}
                      disabled={isView}
                      onChange={(selectedDates: Date[]) => {
                        if (selectedDates && selectedDates.length > 0) {
                          const date = selectedDates[0];
                          const formattedDate =
                            date instanceof Date
                              ? toLocalDateString(date)
                              : date;
                          setInwardData({
                            ...inwardData,
                            grnRecordDate: formattedDate as string,
                          });
                        }
                      }}
                    />
                    {errors.grnRecordDate && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.grnRecordDate}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="dark:border-dark-500 flex items-center justify-end gap-3 border-t border-gray-200 p-5">
                <Button
                  variant="outlined"
                  color="neutral"
                  type="button"
                  onClick={() => setShowDrawer(false)}
                  className="h-10 w-1/2"
                >
                  Cancel
                </Button>
                {!isView && (
                  <Button
                    color="primary"
                    type="button"
                    onClick={handleInwardSubmit}
                    className="h-10 w-1/2"
                  >
                    Submit Inward
                  </Button>
                )}
              </div>
            </DialogPanel>
          </TransitionChild>
        </Dialog>
      </Transition>
    </div>
  );
};

export default TyrePurchaseItemList;
