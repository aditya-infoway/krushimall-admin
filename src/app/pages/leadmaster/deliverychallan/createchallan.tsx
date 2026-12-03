import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeftIcon, CheckIcon, TruckIcon } from "@heroicons/react/24/outline";
import { toast } from "sonner";
import apiHelper from "@/utils/apiHelper";
import { Button, Input, Textarea } from "@/components/ui";
import { Combobox } from "@/components/shared/form/Combobox";
import { DatePicker } from "@/components/shared/form/Datepicker";

const unwrapList = (res: any): any[] => {
  const data = res?.data?.data ?? res?.data ?? res;
  return Array.isArray(data) ? data : [];
};

// DatePicker kabhi Date, kabhi array deta hai
const pickDate = (v: any) => (Array.isArray(v) ? v[0] : v);

export default function DeliveryChallanCreate() {
  const navigate = useNavigate();

  const companyId = Number(localStorage.getItem("companyId"));
  const financialYearId = Number(localStorage.getItem("financialYearId"));

  const [saving, setSaving] = useState(false);
  const [leadOptions, setLeadOptions] = useState<any[]>([]);
  const [selectedLead, setSelectedLead] = useState<any>(null);

  const [challanDate, setChallanDate] = useState<any>(new Date());
  const [chassisNo, setChassisNo] = useState("");
  const [engineNo, setEngineNo] = useState("");
  const [vehicleNo, setVehicleNo] = useState("");
  const [driverName, setDriverName] = useState("");
  const [remarks, setRemarks] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Order bana hua leads hi challan ke liye (delivery order ke baad hoti hai)
  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiHelper.get("/leads");
        const leads = unwrapList(res).filter((l: any) => !!l.order);

        setLeadOptions(
          leads.map((l: any) => ({
            id: l.id,
            quotationNo: l.quotationNo,
            customerName: l.customer?.accountName || "",
            mobile: l.customer?.mobile || "",
            label: `${l.quotationNo} - ${l.customer?.accountName || ""}`,
            raw: l,
          })),
        );
      } catch (error) {
        console.error(error);
        toast.error("Failed to load leads");
      }
    };
    load();
  }, []);

  const clearError = (key: string) => {
    if (errors[key]) {
      const next = { ...errors };
      delete next[key];
      setErrors(next);
    }
  };

  const handleLeadChange = (opt: any) => {
    setSelectedLead(opt);
    clearError("lead");
    // Order me chassis no ho to auto-fill
    setChassisNo(opt?.raw?.order?.chassisNo || "");
  };

  const lead = selectedLead?.raw;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!selectedLead) e.lead = "Please select a lead";
    if (!pickDate(challanDate)) e.challanDate = "Challan date is required";
    if (!chassisNo.trim()) e.chassisNo = "Chassis No is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    if (!companyId || !financialYearId) {
      toast.error("Company or financial year is not selected");
      return;
    }

    setSaving(true);
    try {
      await apiHelper.post("/delivery-challans", {
        companyId,
        financialYearId,
        leadId: Number(selectedLead.id),
        challanDate: pickDate(challanDate),
        chassisNo: chassisNo.trim(),
        engineNo: engineNo.trim() || null,
        vehicleNo: vehicleNo.trim() || null,
        driverName: driverName.trim() || null,
        remarks: remarks.trim() || null,
      });

      toast.success("Delivery challan created successfully!");
      navigate("/leadmaster/deliverychallan");
    } catch (error: any) {
      console.error(error);
      toast.error(
        error?.response?.data?.message || "Failed to create delivery challan",
      );
    } finally {
      setSaving(false);
    }
  };

  const labelCls =
    "text-xs font-medium text-gray-500 uppercase dark:text-gray-400";
  const valueCls = "text-sm font-semibold text-gray-900 dark:text-white";

  return (
    <div className="min-h-screen bg-white p-6 transition-colors duration-200 dark:bg-gray-900">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-4 dark:border-gray-700">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate("/leadmaster/deliverychallan")}
            className="cursor-pointer rounded-full p-2 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <ArrowLeftIcon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">
              Create Delivery Challan
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Challan No will be generated automatically
            </p>
          </div>
        </div>
      </div>

      {/* Lead select */}
      <div className="mb-6 max-w-2xl">
        <Combobox
          label="Select Lead (Quotation No / Customer)"
          data={leadOptions}
          value={selectedLead}
          displayField="label"
          searchFields={["quotationNo", "customerName", "mobile"]}
          placeholder="Search Quotation No / Customer"
          error={errors.lead}
          onChange={handleLeadChange}
          columns={[
            { header: "Quotation No", field: "quotationNo", width: "1.5fr" },
            { header: "Customer", field: "customerName", width: "2fr" },
            { header: "Mobile", field: "mobile", width: "1.4fr" },
          ]}
        />
      </div>

      {/* Customer & Vehicle info (auto from lead) */}
      <div className="mb-6 grid grid-cols-1 gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4 md:grid-cols-4 dark:border-gray-700 dark:bg-gray-800">
        <div>
          <p className={labelCls}>Customer Name</p>
          <p className={valueCls}>{lead?.customer?.accountName || "-"}</p>
        </div>
        <div>
          <p className={labelCls}>Phone</p>
          <p className={valueCls}>{lead?.customer?.mobile || "-"}</p>
        </div>
        <div>
          <p className={labelCls}>Model</p>
          <p className={valueCls}>{lead?.model?.modelName || "-"}</p>
        </div>
        <div>
          <p className={labelCls}>Variant / Colour</p>
          <p className={valueCls}>
            {lead?.showroomVariant?.variantName || "-"} /{" "}
            {lead?.colour?.colourName || "-"}
          </p>
        </div>
      </div>

      {/* Challan details */}
      <div>
        <h3 className="mb-3 text-lg font-semibold text-gray-800 dark:text-white">
          <TruckIcon className="mr-2 mb-1 inline h-5 w-5 text-blue-600 dark:text-blue-400" />
          Challan Details
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Challan Date <span className="text-red-500">*</span>
            </label>
            <DatePicker
              placeholder="Select date..."
              value={challanDate}
              onChange={(d: any) => {
                setChallanDate(d);
                clearError("challanDate");
              }}
              options={{ disableMobile: true }}
            />
            {errors.challanDate && (
              <span className="text-xs text-orange-500">
                {errors.challanDate}
              </span>
            )}
          </div>

          <Input
            label="Chassis No *"
            placeholder="Enter chassis no"
            value={chassisNo}
            onChange={(e) => {
              setChassisNo(e.target.value);
              clearError("chassisNo");
            }}
            error={errors.chassisNo}
          />

          <Input
            label="Engine No"
            placeholder="Enter engine no"
            value={engineNo}
            onChange={(e) => setEngineNo(e.target.value)}
          />

          <Input
            label="Vehicle No"
            placeholder="Enter vehicle no"
            value={vehicleNo}
            onChange={(e) => setVehicleNo(e.target.value)}
          />

          <Input
            label="Driver Name"
            placeholder="Enter driver name"
            value={driverName}
            onChange={(e) => setDriverName(e.target.value)}
          />
        </div>

        <div className="mt-4 max-w-2xl">
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Remarks
          </label>
          <Textarea
            rows={3}
            placeholder="Enter remarks"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            className="resize-none"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex w-full max-w-md gap-3">
        <Button
          color="primary"
          onClick={handleSave}
          disabled={saving}
          className="flex-1"
        >
          <CheckIcon className="mr-1.5 h-4 w-4" />
          {saving ? "Saving..." : "Create Challan"}
        </Button>
        <Button
          color="success"
          onClick={() => navigate("/leadmaster/deliverychallan")}
          disabled={saving}
          className="flex-1"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}