// src/app/pages/franchise/franchise.tsx
import React, { useState, useEffect, useMemo } from "react";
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
import { Fragment } from "react";
import { RiFileExcel2Fill, RiFilePdfFill } from "react-icons/ri";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EllipsisHorizontalIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
} from "@heroicons/react/24/outline";
import { Table, THead, TBody, Tr, Th, Td } from "@/components/ui/Table";
import { Button, Checkbox, Input } from "@/components/ui";
import { Combobox } from "@/components/shared/form/StyledCombobox";
import { Listbox } from "@/components/shared/form/StyledListbox";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import SmartPagination from "@/components/shared/SmartPagination";
import apiHelper from "@/utils/apiHelper";
import { toast } from "sonner";
import { Country, State, City } from "country-state-city";

// ─── Types ──────────────────────────────────────────────────────────────────
interface Franchise {
  id: number;
  franchiseCode: string | null;
  name: string;
  ownerName: string;
  email: string;
  mobile: string;
  alternateMobile: string | null;
  gstNumber: string | null;
  panNumber: string | null;
  country: string | null;
  state: string | null;
  district: string | null;
  city: string | null;
  pincode: string | null;
  address: string | null;
  isActive: boolean;
  createdAt: string;
}

interface FormValues {
  name: string;
  ownerName: string;
  email: string;
  password: string;
  confirmPassword: string;
  mobile: string;
  alternateMobile: string;
  gstNumber: string;
  panNumber: string;
  countryCode: string;
  country: string;
  stateCode: string;
  state: string;
  district: string;
  city: string;
  pincode: string;
  address: string;
  isActive: boolean;
}

interface Option {
  value: string;
  label: string;
}

// ─── Helpers ────────────────────────────────────────────────────────────────
const formatDate = (dateString: string) => {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateString;
  }
};

const emptyForm: FormValues = {
  name: "",
  ownerName: "",
  email: "",
  password: "",
  confirmPassword: "",
  mobile: "",
  alternateMobile: "",
  gstNumber: "",
  panNumber: "",
  countryCode: "IN",
  country: "India",
  stateCode: "",
  state: "",
  district: "",
  city: "",
  pincode: "",
  address: "",
  isActive: true,
};

// ─── Options ────────────────────────────────────────────────────────────────
const entriesOptions = [
  { id: 10, name: "10" },
  { id: 20, name: "20" },
  { id: 30, name: "30" },
  { id: 40, name: "40" },
  { id: 50, name: "50" },
  { id: 100, name: "100" },
];

const statusOptions = [
  { label: "Active", value: true },
  { label: "Inactive", value: false },
];

const statusFilterOptions = [
  { id: "All", name: "All Statuses" },
  { id: "active", name: "Active" },
  { id: "inactive", name: "Inactive" },
];

// ─── Main Component ─────────────────────────────────────────────────────────
const FranchisePage = () => {
  const [showDrawer, setShowDrawer] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [franchises, setFranchises] = useState<Franchise[]>([]);
  const [search, setSearch] = useState("");
  const [showFilterBar, setShowFilterBar] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [counts, setCounts] = useState({
    total: 0,
    active: 0,
    inactive: 0,
  });

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmState, setConfirmState] = useState<
    "pending" | "success" | "error"
  >("pending");
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [isBulkDelete, setIsBulkDelete] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ─── Form State ─────────────────────────────────────────────────────────
  const [formData, setFormData] = useState<FormValues>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ─── Location Options ───────────────────────────────────────────────────
  const countryOptions: Option[] = useMemo(
    () =>
      Country.getAllCountries().map((c) => ({
        value: c.isoCode,
        label: c.name,
      })),
    [],
  );

  const stateOptions: Option[] = useMemo(() => {
    if (!formData.countryCode) return [];
    return State.getStatesOfCountry(formData.countryCode).map((s) => ({
      value: s.isoCode,
      label: s.name,
    }));
  }, [formData.countryCode]);

  const cityOptions: Option[] = useMemo(() => {
    if (!formData.countryCode || !formData.stateCode) return [];
    return City.getCitiesOfState(formData.countryCode, formData.stateCode).map(
      (c) => ({
        value: c.name,
        label: c.name,
      }),
    );
  }, [formData.countryCode, formData.stateCode]);

  const districtOptions = cityOptions;

  // ─── Fetch ──────────────────────────────────────────────────────────────
  useEffect(() => {
    getFranchises();
  }, []);

  const getFranchises = async () => {
    try {
      setLoading(true);
      const response = await apiHelper.get("/franchise");
      const data = response?.data || response;
      const rows = Array.isArray(data) ? data : [];
      setFranchises(rows);
      if (response?.counts) {
        setCounts(response.counts);
      } else {
        const active = rows.filter((r: Franchise) => r.isActive).length;
        setCounts({
          total: rows.length,
          active,
          inactive: rows.length - active,
        });
      }
    } catch (error) {
      console.error("Failed to fetch franchises:", error);
      setFranchises([]);
    } finally {
      setLoading(false);
    }
  };

  // ─── Drawer open/close ──────────────────────────────────────────────────
  const handleOpenAddDrawer = () => {
    setEditId(null);
    setFormData(emptyForm);
    setErrors({});
    setShowDrawer(true);
  };

  const handleOpenEditDrawer = (item: Franchise) => {
    setEditId(item.id);
    // Derive countryCode / stateCode from stored names
    const c = Country.getAllCountries().find((x) => x.name === item.country);
    const countryCode = c?.isoCode || "";
    const s = State.getStatesOfCountry(countryCode).find(
      (x) => x.name === item.state,
    );
    const stateCode = s?.isoCode || "";

    setFormData({
      name: item.name,
      ownerName: item.ownerName,
      email: item.email,
      password: "",
      confirmPassword: "",
      mobile: item.mobile,
      alternateMobile: item.alternateMobile || "",
      gstNumber: item.gstNumber || "",
      panNumber: item.panNumber || "",
      countryCode,
      country: item.country || "India",
      stateCode,
      state: item.state || "",
      district: item.district || "",
      city: item.city || "",
      pincode: item.pincode || "",
      address: item.address || "",
      isActive: item.isActive === true, // ← explicit boolean
    });
    setErrors({});
    setShowDrawer(true);
  };

  // ─── Field handlers ─────────────────────────────────────────────────────
  const setField = (field: keyof FormValues, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!formData.name.trim()) e.name = "Name is required";
    if (!formData.ownerName.trim()) e.ownerName = "Owner name is required";
    if (!formData.email.trim()) e.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(formData.email))
      e.email = "Invalid email address";
    if (!formData.mobile.trim()) e.mobile = "Mobile is required";
    else if (!/^\+?\d{7,15}$/.test(formData.mobile))
      e.mobile = "Invalid mobile number";
    if (editId === null) {
      if (!formData.password) e.password = "Password is required";
      else if (formData.password.length < 6)
        e.password = "Password must be at least 6 characters";
    } else if (formData.password && formData.password.length < 6) {
      e.password = "Password must be at least 6 characters";
    }
    if (formData.password !== formData.confirmPassword)
      e.confirmPassword = "Passwords do not match";
    if (!formData.countryCode) e.country = "Country is required";
    if (!formData.stateCode) e.state = "State is required";
    if (!formData.city.trim()) e.city = "City is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    try {
      const payload: any = {
        name: formData.name.trim(),
        ownerName: formData.ownerName.trim(),
        email: formData.email.trim().toLowerCase(),
        mobile: formData.mobile.trim(),
        alternateMobile: formData.alternateMobile.trim() || null,
        gstNumber: formData.gstNumber.trim().toUpperCase() || null,
        panNumber: formData.panNumber.trim().toUpperCase() || null,
        country: formData.country || "India",
        state: formData.state || null,
        district: formData.district || null,
        city: formData.city || null,
        pincode: formData.pincode.trim() || null,
        address: formData.address.trim() || null,
        isActive: formData.isActive === true,
      };
      if (formData.password) payload.password = formData.password;

      if (editId !== null) {
        await apiHelper.put(`/franchise/${editId}`, payload);
        toast.success("Franchise updated successfully!");
      } else {
        const companyId = Number(localStorage.getItem("companyId"));
        if (!companyId) {
          toast.error("Please select a company first");
          return;
        }
        payload.companyId = companyId;
        await apiHelper.post("/franchise", payload);
        toast.success("Franchise created successfully!");
      }
      await getFranchises();
      setShowDrawer(false);
    } catch (error: any) {
      console.error("Save failed:", error);
      toast.error(
        error?.response?.data?.message ||
          "Failed to save franchise. Please try again.",
      );
    }
  };

  // ─── Delete ─────────────────────────────────────────────────────────────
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
          selectedIds.map((id) => apiHelper.delete(`/franchise/${id}`)),
        );
        toast.success(`${selectedIds.length} franchises deleted successfully!`);
        setSelectedIds([]);
      } else {
        if (deleteTargetId === null) return;
        await apiHelper.delete(`/franchise/${deleteTargetId}`);
        toast.success("Franchise deleted successfully!");
        setDeleteTargetId(null);
      }
      await getFranchises();
      setCurrentPage(1);
      setConfirmState("success");
      setTimeout(() => setShowConfirmModal(false), 1500);
    } catch (error: any) {
      console.error("Delete failed:", error);
      setConfirmState("error");
      toast.error(
        error?.response?.data?.message || "Failed to delete. Please try again.",
      );
    } finally {
      setConfirmLoading(false);
    }
  };

  // ─── Status toggle ──────────────────────────────────────────────────────
  const handleToggleStatus = async (id: number, current: boolean) => {
    try {
      const res = await apiHelper.patch(`/franchise/${id}/status`, {
        isActive: !current,
      });
      const updated = res?.data || res;
      setFranchises((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, isActive: updated?.isActive ?? !current }
            : item,
        ),
      );
      setCounts((prev) => {
        const active = prev.active + (current ? -1 : 1);
        return { ...prev, active, inactive: prev.total - active };
      });
    } catch (error) {
      console.error(error);
      await getFranchises();
    }
  };

  // ─── Filter data ────────────────────────────────────────────────────────
  const filteredData = franchises.filter((item) => {
    const searchText = search.trim().toLowerCase();
    const matchesSearch =
      !searchText ||
      [
        item.franchiseCode,
        item.name,
        item.ownerName,
        item.email,
        item.mobile,
        item.city,
      ]
        .map((v) => String(v ?? "").toLowerCase())
        .some((v) => v.includes(searchText));

    const matchesStatus =
      selectedStatusFilter === "All" ||
      (selectedStatusFilter === "active" && item.isActive) ||
      (selectedStatusFilter === "inactive" && !item.isActive);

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

  const labelClass =
    "dark:text-dark-200 mb-1 block text-sm font-medium text-gray-700";
  const disabledClass = (disabled: boolean) =>
    disabled ? "pointer-events-none opacity-60" : "";

  return (
    <div className="relative min-h-screen space-y-6 p-4 pb-28 text-gray-900 md:p-6 dark:text-gray-100">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 md:text-2xl dark:text-white">
            Franchise List
          </h1>
          <p className="dark:text-dark-300 mt-1 text-sm text-gray-500">
            Manage all franchises from here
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
            onClick={handleOpenAddDrawer}
            className="whitespace-nowrap"
          >
            <PlusIcon className="mr-1.5 size-4.5" />
            Add Franchise
          </Button>
        </div>
      </div>

      {/* Summary badges */}
      <div className="flex flex-wrap gap-3">
        <div className="dark:bg-dark-800 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm">
          Total: <span className="font-semibold">{counts.total}</span>
        </div>
        <div className="dark:bg-dark-800 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm">
          Active:{" "}
          <span className="font-semibold text-green-600">{counts.active}</span>
        </div>
        <div className="dark:bg-dark-800 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm">
          Inactive:{" "}
          <span className="font-semibold text-red-600">{counts.inactive}</span>
        </div>
      </div>

      {/* Search */}
      <div className="relative w-full max-w-md">
        <MagnifyingGlassIcon className="absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search franchise, owner, email or city..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="dark:border-dark-500 dark:bg-dark-800 w-full rounded-lg border border-gray-300 bg-white py-2.5 pr-4 pl-10 text-sm outline-none"
        />
      </div>

      {/* Filter Bar */}
      {showFilterBar && (
        <div className="dark:bg-dark-700 dark:border-dark-500 animate-in fade-in slide-in-from-top-2 rounded-xl border border-gray-200 bg-white p-4 transition-all duration-150">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
            <div className="flex flex-col gap-1">
              <span className="dark:text-dark-200 text-sm font-medium text-gray-700">
                Status
              </span>
              <Listbox
                data={statusFilterOptions}
                value={
                  statusFilterOptions.find(
                    (o) => o.id === selectedStatusFilter,
                  ) || statusFilterOptions[0]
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
        </div>
      )}

      {/* Table */}
      <div className="dark:bg-dark-800 dark:border-dark-700 rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <Table
            hoverable
            className="w-full min-w-225 text-left [&_.table-th]:font-semibold"
          >
            <THead className="dark:bg-dark-700/60 dark:border-dark-600 border-b border-gray-200 bg-gray-100">
              <Tr>
                {/* <Th className="w-12 py-3.5 text-center">
                  <Checkbox
                    className="size-4.5"
                    checked={isAllPageSelected}
                    onChange={(e: any) => handleSelectAll(e.target.checked)}
                  />
                </Th> */}
                <Th className="w-16 py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  S.No
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Code
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Franchise
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Owner
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Email
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  Mobile
                </Th>
                <Th className="py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
                  City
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
              {currentItems.map((item, index) => {
                const isRowSelected = selectedIds.includes(item.id);
                return (
                  <Tr
                    key={item.id}
                    className={`${
                      isRowSelected ? "dark:bg-dark-600/30 bg-gray-50/50" : ""
                    } dark:hover:bg-dark-700/40 transition-colors hover:bg-gray-50/30`}
                  >
                    {/* <Td className="py-4 text-center">
                      <Checkbox
                        className="size-4.5"
                        checked={isRowSelected}
                        onChange={() => handleSelectRow(item.id)}
                      />
                    </Td> */}
                    <Td className="py-4 font-medium text-gray-500">
                      {indexOfFirstItem + index + 1}
                    </Td>
                    <Td className="dark:text-dark-200 py-4 text-gray-600">
                      {item.franchiseCode || "-"}
                    </Td>
                    <Td className="py-4 font-medium text-gray-900 dark:text-gray-400">
                      {item.name}
                    </Td>
                    <Td className="dark:text-dark-200 py-4 text-gray-600">
                      {item.ownerName}
                    </Td>
                    <Td className="dark:text-dark-200 py-4 text-gray-600">
                      {item.email}
                    </Td>
                    <Td className="dark:text-dark-200 py-4 text-gray-600">
                      {item.mobile}
                    </Td>
                    <Td className="dark:text-dark-200 py-4 text-gray-600">
                      {item.city || "-"}
                    </Td>
                    <Td className="py-4">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleStatus(item.id, item.isActive)
                        }
                        className={`relative h-6 w-12 rounded-full transition-all ${
                          item.isActive
                            ? "bg-primary-500"
                            : "dark:bg-dark-600 bg-gray-300"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                            item.isActive ? "left-6.5" : "left-0.5"
                          }`}
                        />
                      </button>
                    </Td>
                    <Td className="py-4 text-gray-500 dark:text-gray-400">
                      {formatDate(item.createdAt)}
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
                                  onClick={() => handleOpenEditDrawer(item)}
                                  className={`${
                                    active
                                      ? "dark:bg-dark-600 text-primary-600 bg-gray-50 dark:text-white"
                                      : "dark:text-dark-200 text-gray-700"
                                  } flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium`}
                                >
                                  <PencilIcon className="size-4" /> Edit
                                </button>
                              )}
                            </MenuItem>
                            {/* <MenuItem>
                              {({ active }) => (
                                <button
                                  onClick={() => handleDelete(item.id)}
                                  className={`${
                                    active
                                      ? "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400"
                                      : "dark:text-dark-200 text-gray-700"
                                  } flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium`}
                                >
                                  <TrashIcon className="size-4" /> Delete
                                </button>
                              )}
                            </MenuItem> */}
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
                    colSpan={11}
                    className="py-12 text-center text-gray-400 dark:text-gray-500"
                  >
                    {loading ? "Loading..." : "No franchises found"}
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

            <div className="order-2 flex justify-center md:w-1/3">
              <SmartPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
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

      {/* Right Side Drawer */}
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
            <DialogPanel className="dark:bg-dark-700 fixed top-0 right-0 flex h-full w-full max-w-full transform-gpu flex-col bg-white shadow-2xl transition-transform duration-200 sm:max-w-xl md:max-w-2xl lg:max-w-3xl xl:max-w-4xl">
              <div className="flex h-full flex-col">
                {/* Header */}
                <div className="bg-primary-600 dark:bg-primary-700 flex items-center justify-between px-4 py-3 sm:px-5 sm:py-4">
                  <h2 className="text-base font-semibold text-white sm:text-lg">
                    {editId !== null ? "Edit Franchise" : "Add Franchise"}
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
                <div className="grow space-y-5 overflow-y-auto p-4 sm:p-5">
                  {/* Basic Details */}
                  <div>
                    <h3 className="dark:text-dark-200 mb-3 text-sm font-semibold tracking-wide text-gray-500 uppercase">
                      Basic Details
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                      <div>
                        <label className={labelClass}>
                          Franchise Name <span className="text-red-500">*</span>
                        </label>
                        <Input
                          placeholder="Enter franchise name"
                          value={formData.name}
                          onChange={(e) => setField("name", e.target.value)}
                        />
                        {errors.name && (
                          <span className="text-xs text-orange-500">
                            {errors.name}
                          </span>
                        )}
                      </div>

                      <div>
                        <label className={labelClass}>
                          Owner Name <span className="text-red-500">*</span>
                        </label>
                        <Input
                          placeholder="Enter owner name"
                          value={formData.ownerName}
                          onChange={(e) =>
                            setField("ownerName", e.target.value)
                          }
                        />
                        {errors.ownerName && (
                          <span className="text-xs text-orange-500">
                            {errors.ownerName}
                          </span>
                        )}
                      </div>

                      <div>
                        <label className={labelClass}>
                          Email <span className="text-red-500">*</span>
                        </label>
                        <Input
                          type="email"
                          placeholder="Enter email"
                          value={formData.email}
                          onChange={(e) => setField("email", e.target.value)}
                        />
                        {errors.email && (
                          <span className="text-xs text-orange-500">
                            {errors.email}
                          </span>
                        )}
                      </div>

                      <div>
                        <label className={labelClass}>
                          Mobile <span className="text-red-500">*</span>
                        </label>
                        <Input
                          placeholder="Enter mobile number"
                          value={formData.mobile}
                          onChange={(e) => setField("mobile", e.target.value)}
                        />
                        {errors.mobile && (
                          <span className="text-xs text-orange-500">
                            {errors.mobile}
                          </span>
                        )}
                      </div>

                      <div>
                        <label className={labelClass}>Alternate Mobile</label>
                        <Input
                          placeholder="Alternate mobile"
                          value={formData.alternateMobile}
                          onChange={(e) =>
                            setField("alternateMobile", e.target.value)
                          }
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Password{" "}
                          {editId === null ? (
                            <span className="text-red-500">*</span>
                          ) : (
                            <span className="text-xs font-normal text-gray-400">
                              (leave blank to keep current)
                            </span>
                          )}
                        </label>

                        <div className="relative">
                          <LockClosedIcon className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-gray-400" />
                          <Input
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            placeholder={
                              editId === null
                                ? "Enter password"
                                : "New password (optional)"
                            }
                            value={formData.password}
                            onChange={(e) =>
                              setField("password", e.target.value)
                            }
                            className="pr-10 pl-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                            tabIndex={-1}
                          >
                            {showPassword ? (
                              <EyeSlashIcon className="size-4.5" />
                            ) : (
                              <EyeIcon className="size-4.5" />
                            )}
                          </button>
                        </div>

                        {errors.password && (
                          <span className="text-xs text-orange-500">
                            {errors.password}
                          </span>
                        )}
                      </div>

                      <div>
                        <label className={labelClass}>
                          Confirm Password{" "}
                          {editId === null && (
                            <span className="text-red-500">*</span>
                          )}
                        </label>

                        <div className="relative">
                          <LockClosedIcon className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-gray-400" />
                          <Input
                            type={showConfirmPassword ? "text" : "password"}
                            autoComplete="new-password"
                            placeholder="Re-enter password"
                            value={formData.confirmPassword}
                            onChange={(e) =>
                              setField("confirmPassword", e.target.value)
                            }
                            className="pr-10 pl-10"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword((prev) => !prev)
                            }
                            className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                            tabIndex={-1}
                          >
                            {showConfirmPassword ? (
                              <EyeSlashIcon className="size-4.5" />
                            ) : (
                              <EyeIcon className="size-4.5" />
                            )}
                          </button>
                        </div>

                        {errors.confirmPassword && (
                          <span className="text-xs text-orange-500">
                            {errors.confirmPassword}
                          </span>
                        )}
                      </div>

                      <div>
                        <label className={labelClass}>GST Number</label>
                        <Input
                          placeholder="GST number"
                          value={formData.gstNumber}
                          onChange={(e) =>
                            setField("gstNumber", e.target.value)
                          }
                        />
                      </div>

                      <div>
                        <label className={labelClass}>PAN Number</label>
                        <Input
                          placeholder="PAN number"
                          value={formData.panNumber}
                          onChange={(e) =>
                            setField("panNumber", e.target.value)
                          }
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Status</label>
                        <Listbox
                          data={statusOptions}
                          displayField="label"
                          value={
                            statusOptions.find(
                              (o) => o.value === formData.isActive,
                            ) || statusOptions[0]
                          }
                          onChange={(val: any) =>
                            setField("isActive", !!val?.value)
                          }
                          placeholder="Select Status"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Location Details */}
                  <div>
                    <h3 className="dark:text-dark-200 mb-3 text-sm font-semibold tracking-wide text-gray-500 uppercase">
                      Location Details
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                      {/* Country */}
                      <div>
                        <label className={labelClass}>
                          Country <span className="text-red-500">*</span>
                        </label>
                        <Combobox
                          data={countryOptions}
                          displayField="label"
                          searchFields={["label"]}
                          placeholder="Search Country"
                          value={
                            countryOptions.find(
                              (o) => o.value === formData.countryCode,
                            ) || null
                          }
                          onChange={(selected: Option | null) => {
                            setFormData((prev) => ({
                              ...prev,
                              countryCode: selected?.value || "",
                              country: selected?.label || "",
                              stateCode: "",
                              state: "",
                              district: "",
                              city: "",
                            }));
                          }}
                        />
                        {errors.country && (
                          <span className="text-xs text-orange-500">
                            {errors.country}
                          </span>
                        )}
                      </div>

                      {/* State */}
                      <div>
                        <label className={labelClass}>
                          State <span className="text-red-500">*</span>
                        </label>
                        <div className={disabledClass(!formData.countryCode)}>
                          <Combobox
                            data={stateOptions}
                            displayField="label"
                            searchFields={["label"]}
                            placeholder="Search State"
                            value={
                              stateOptions.find(
                                (o) => o.value === formData.stateCode,
                              ) || null
                            }
                            onChange={(selected: Option | null) => {
                              setFormData((prev) => ({
                                ...prev,
                                stateCode: selected?.value || "",
                                state: selected?.label || "",
                                district: "",
                                city: "",
                              }));
                            }}
                          />
                        </div>
                        {errors.state && (
                          <span className="text-xs text-orange-500">
                            {errors.state}
                          </span>
                        )}
                      </div>

                      {/* District */}
                      <div>
                        <label className={labelClass}>District</label>
                        <div className={disabledClass(!formData.stateCode)}>
                          <Combobox
                            data={districtOptions}
                            displayField="label"
                            searchFields={["label"]}
                            placeholder="Search District"
                            value={
                              districtOptions.find(
                                (o) => o.value === formData.district,
                              ) || null
                            }
                            onChange={(selected: Option | null) =>
                              setField("district", selected?.value || "")
                            }
                          />
                        </div>
                      </div>

                      {/* City */}
                      <div>
                        <label className={labelClass}>
                          City <span className="text-red-500">*</span>
                        </label>
                        <div className={disabledClass(!formData.stateCode)}>
                          <Combobox
                            data={cityOptions}
                            displayField="label"
                            searchFields={["label"]}
                            placeholder="Search City"
                            value={
                              cityOptions.find(
                                (o) => o.value === formData.city,
                              ) || null
                            }
                            onChange={(selected: Option | null) =>
                              setField("city", selected?.value || "")
                            }
                          />
                        </div>
                        {errors.city && (
                          <span className="text-xs text-orange-500">
                            {errors.city}
                          </span>
                        )}
                      </div>

                      <div>
                        <label className={labelClass}>Pincode</label>
                        <Input
                          placeholder="Enter pincode"
                          value={formData.pincode}
                          onChange={(e) => setField("pincode", e.target.value)}
                        />
                      </div>

                      <div className="sm:col-span-2 lg:col-span-3">
                        <label className={labelClass}>Address</label>
                        <textarea
                          rows={3}
                          placeholder="Enter full address"
                          value={formData.address}
                          onChange={(e) => setField("address", e.target.value)}
                          className="dark:border-dark-500 dark:bg-dark-800 focus:border-primary-500 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="dark:border-dark-500 flex flex-col-reverse items-center justify-end gap-3 border-t border-gray-200 p-4 sm:flex-row sm:p-5">
                  <Button
                    variant="outlined"
                    color="neutral"
                    type="button"
                    onClick={() => setShowDrawer(false)}
                    className="h-10 w-full sm:w-auto sm:min-w-[100px]"
                  >
                    Cancel
                  </Button>
                  <Button
                    color="primary"
                    type="button"
                    onClick={handleSave}
                    className="h-10 w-full sm:w-auto sm:min-w-[100px]"
                  >
                    {editId !== null ? "Update" : "Save"}
                  </Button>
                </div>
              </div>
            </DialogPanel>
          </TransitionChild>
        </Dialog>
      </Transition>

      {/* Confirmation Modal */}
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
              ? "Delete Selected Franchises?"
              : "Are you sure?",
            description: isBulkDelete
              ? `Are you sure you want to delete ${selectedIds.length} selected franchises? This action cannot be undone.`
              : "Are you sure you want to delete this franchise? Once deleted, it cannot be restored.",
            actionText: isBulkDelete ? "Delete All" : "Delete",
          },
          success: {
            title: "Deleted Successfully",
            description: isBulkDelete
              ? `${selectedIds.length} franchises have been deleted.`
              : "The franchise has been deleted.",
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
};

export default FranchisePage;
