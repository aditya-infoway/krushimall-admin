import { Fragment, useEffect, useState } from "react";
import {
  Menu,
  MenuButton,
  MenuItems,
  MenuItem,
  Transition,
} from "@headlessui/react";
import {
  EllipsisHorizontalIcon,
  MagnifyingGlassIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PrinterIcon,
  TrashIcon,
  PlusIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import apiHelper from "@/utils/apiHelper";
import { Button } from "@/components/ui";
import { Table, THead, TBody, Tr, Th, Td } from "@/components/ui/Table";
import { ConfirmModal } from "@/components/shared/ConfirmModal";

const entriesOptions = [10, 20, 30, 40, 50, 100];

type Challan = {
  id: number;
  challanNo: string;
  challanDate: string;
  chassisNo?: string;
  engineNo?: string;
  customer?: { accountName?: string; mobile?: string };
  lead?: {
    quotationNo?: string;
    model?: { modelName?: string };
    showroomVariant?: { variantName?: string };
    colour?: { colourName?: string };
  };
};

const unwrapList = (res: any): any[] => {
  const data = res?.data?.data ?? res?.data ?? res;
  return Array.isArray(data) ? data : [];
};

export default function DeliveryChallan() {
  const navigate = useNavigate();

  const [rows, setRows] = useState<Challan[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmState, setConfirmState] = useState<
    "pending" | "success" | "error"
  >("pending");
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const fetchChallans = async () => {
    try {
      setLoading(true);
      const res = await apiHelper.get("/delivery-challans");
      setRows(unwrapList(res));
    } catch (error) {
      console.error("Failed to fetch delivery challans:", error);
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChallans();
  }, []);

  // ─── Search ──────────────────────────────────────────
  const text = search.trim().toLowerCase();
  const filteredData = rows.filter((r) =>
    [
      r.challanNo,
      r.customer?.accountName,
      r.customer?.mobile,
      r.lead?.quotationNo,
      r.lead?.model?.modelName,
      r.lead?.showroomVariant?.variantName,
      r.lead?.colour?.colourName,
      r.chassisNo,
      r.engineNo,
    ].some((f) => String(f ?? "").toLowerCase().includes(text)),
  );

  // ─── Pagination ──────────────────────────────────────
  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  // ─── Actions ─────────────────────────────────────────
  const handlePrint = async (id: number) => {
    try {
      const blob = await apiHelper.getBlob(`/delivery-challans/${id}/print`);
      const url = window.URL.createObjectURL(blob);
      window.open(url, "_blank");
      setTimeout(() => window.URL.revokeObjectURL(url), 60000);
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate challan PDF");
    }
  };

  const handleDelete = (id: number) => {
    setDeleteTargetId(id);
    setConfirmState("pending");
    setShowConfirmModal(true);
  };

  const performDelete = async () => {
    if (deleteTargetId === null) return;
    setConfirmLoading(true);
    try {
      await apiHelper.delete(`/delivery-challans/${deleteTargetId}`);
      toast.success("Delivery challan deleted successfully!");
      await fetchChallans();
      setDeleteTargetId(null);
      setConfirmState("success");
      setTimeout(() => setShowConfirmModal(false), 1500);
    } catch (error: any) {
      setConfirmState("error");
      toast.error(error.response?.data?.message || "Failed to delete.");
    } finally {
      setConfirmLoading(false);
    }
  };

  const thCls =
    "py-3.5 text-xs font-semibold tracking-wider text-gray-500 uppercase whitespace-nowrap dark:text-gray-400";

  return (
    <div className="relative min-h-screen space-y-6 p-4 pb-28 text-gray-900 md:p-6 dark:text-gray-100">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 md:text-2xl dark:text-white">
            Delivery Challan
          </h1>
          <p className="dark:text-dark-300 mt-1 text-sm text-gray-500">
            Manage all delivery challans
          </p>
        </div>

        <Button
          color="primary"
          onClick={() => navigate("/leadmaster/deliverychallan/create")}
          className="whitespace-nowrap"
        >
          <PlusIcon className="mr-1 size-4.5" />
          Create Challan
        </Button>
      </div>

      {/* Search */}
      <div className="relative w-full max-w-md">
        <MagnifyingGlassIcon className="absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search challan, customer, chassis..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="dark:border-dark-500 dark:bg-dark-800 w-full rounded-lg border border-gray-300 bg-white py-2.5 pr-4 pl-10 text-sm outline-none"
        />
      </div>

      {/* Table */}
      <div className="dark:bg-dark-800 dark:border-dark-700 rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <Table
            hoverable
            className="w-full min-w-[1100px] text-left [&_.table-th]:font-semibold"
          >
            <THead className="dark:bg-dark-700/60 dark:border-dark-600 border-b border-gray-200 bg-gray-100">
              <Tr>
                <Th className={`${thCls} w-16`}>S.No</Th>
                <Th className={thCls}>Challan No</Th>
                <Th className={thCls}>Date</Th>
                <Th className={thCls}>Customer</Th>
                <Th className={thCls}>Quotation No</Th>
                <Th className={thCls}>Model</Th>
                <Th className={thCls}>Variant</Th>
                <Th className={thCls}>Colour</Th>
                <Th className={thCls}>Chassis No</Th>
                <Th className={`${thCls} w-20 text-center`}>Actions</Th>
              </Tr>
            </THead>

            <TBody className="dark:divide-dark-700 divide-y divide-gray-200">
              {loading ? (
                <Tr>
                  <Td colSpan={10} className="py-12 text-center text-gray-400">
                    Loading...
                  </Td>
                </Tr>
              ) : currentItems.length === 0 ? (
                <Tr>
                  <Td colSpan={10} className="py-12 text-center text-gray-400">
                    No delivery challans found
                  </Td>
                </Tr>
              ) : (
                currentItems.map((item, index) => (
                  <Tr
                    key={item.id}
                    className="dark:hover:bg-dark-700/40 transition-colors hover:bg-gray-50/30"
                  >
                    <Td className="py-4 font-medium text-gray-500">
                      {indexOfFirstItem + index + 1}
                    </Td>
                    <Td className="py-4 font-bold whitespace-nowrap">
                      {item.challanNo}
                    </Td>
                    <Td className="py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">
                      {item.challanDate
                        ? new Date(item.challanDate).toLocaleDateString(
                            "en-GB",
                          )
                        : "-"}
                    </Td>
                    <Td className="py-4">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {item.customer?.accountName || "-"}
                      </div>
                      <div className="text-xs text-gray-500">
                        {item.customer?.mobile || ""}
                      </div>
                    </Td>
                    <Td className="py-4 whitespace-nowrap">
                      {item.lead?.quotationNo || "-"}
                    </Td>
                    <Td className="py-4">
                      {item.lead?.model?.modelName || "-"}
                    </Td>
                    <Td className="py-4">
                      {item.lead?.showroomVariant?.variantName || "-"}
                    </Td>
                    <Td className="py-4">
                      {item.lead?.colour?.colourName || "-"}
                    </Td>
                    <Td className="py-4 whitespace-nowrap">
                      {item.chassisNo || "-"}
                    </Td>
                    <Td className="py-4 text-center">
                      <Menu
                        as="div"
                        className="relative inline-block text-left"
                      >
                        <MenuButton className="dark:hover:bg-dark-600 dark:text-dark-200 inline-flex size-8 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100">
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
                            className="dark:bg-dark-800 dark:ring-dark-500 dark:border-dark-500 z-[100] w-36 rounded-lg border border-gray-100 bg-white p-1 shadow-lg ring-1 ring-black/5 focus:outline-none"
                          >
                            <MenuItem>
                              {({ active }) => (
                                <button
                                  type="button"
                                  onClick={() => handlePrint(item.id)}
                                  className={`${
                                    active
                                      ? "dark:bg-dark-600 text-primary-600 bg-gray-50 dark:text-white"
                                      : "dark:text-dark-200 text-gray-700"
                                  } flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium`}
                                >
                                  <PrinterIcon className="size-4" />
                                  Print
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
                ))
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
                      className="dark:bg-dark-700 dark:border-dark-600 z-[200] w-20 space-y-0.5 rounded-lg border border-gray-200 bg-white p-1 shadow-xl ring-1 ring-black/5 focus:outline-none"
                    >
                      {entriesOptions.map((opt) => (
                        <MenuItem key={opt}>
                          {({ active }) => (
                            <button
                              type="button"
                              onClick={() => {
                                setItemsPerPage(opt);
                                setCurrentPage(1);
                              }}
                              className={`flex w-full items-center rounded-md px-3 py-1.5 text-sm font-medium ${
                                opt === itemsPerPage
                                  ? "bg-primary-500 text-white"
                                  : active
                                    ? "dark:bg-dark-600 bg-gray-100 text-gray-900 dark:text-white"
                                    : "text-gray-700 dark:text-gray-200"
                              }`}
                            >
                              {opt}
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
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="dark:hover:bg-dark-700 inline-flex size-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 disabled:opacity-40 dark:text-gray-400"
                >
                  <ChevronLeftIcon className="size-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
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
                    setCurrentPage((p) => Math.min(p + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="dark:hover:bg-dark-700 inline-flex size-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 disabled:opacity-40 dark:text-gray-400"
                >
                  <ChevronRightIcon className="size-4" />
                </button>
              </div>
            </div>

            <div className="order-3 flex items-center justify-center text-sm text-gray-500 select-none md:w-1/3 md:justify-end dark:text-gray-400">
              <span>
                {indexOfFirstItem + 1} -{" "}
                {Math.min(indexOfLastItem, totalItems)} of {totalItems} entries
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Confirm Delete */}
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
            title: "Are you sure?",
            description:
              "Are you sure you want to delete this challan? Once deleted, it cannot be restored.",
            actionText: "Delete",
          },
          success: {
            title: "Deleted Successfully",
            description: "The delivery challan has been deleted.",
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