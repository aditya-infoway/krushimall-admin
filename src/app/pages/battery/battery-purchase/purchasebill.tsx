// src/app/pages/purchase/tractor/add.tsx
import React, { useState, useMemo, useEffect } from "react";
import type { PurchaseRegisterRow } from "./register";
import { useNavigate, useParams } from "react-router-dom";
import {
  XMarkIcon,
  CheckIcon,
  MagnifyingGlassIcon,
  BuildingOffice2Icon,
  ArrowLeftIcon,
} from "@heroicons/react/24/outline";
import { Input } from "@/components/ui";
import { Listbox } from "@/components/shared/form/StyledListbox";
import { DatePicker } from "@/components/shared/form/Datepicker";
import emptyStateImage from "@/assets/notfound.png";
import { Country, State, City } from "country-state-city";
import { Radio } from "@/components/ui";
import apiHelper from "@/utils/apiHelper";
import { toast } from "sonner";
// ---------- Types ----------
import { PlusIcon } from "@heroicons/react/24/outline";
import { Combobox } from "@/components/shared/form/Combobox";
import { Fragment } from "react";
import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import { Button } from "@/components/ui";
interface TractorPurchaseBillProps {
  onBack?: () => void;
  onSaved?: (row: PurchaseRegisterRow) => void;
}

interface VehicleOption {
  id: number;
  itemName: string;
  brandName: string;
  itemCode: string;
  shortName: string;
  hsnCode: string;
  taxSlab: string;
  batteryType: string;
  technology: string;
  voltage: string;
  capacityAh: number;
  cca: number;
  terminalPosition: string;
  warrantyMonths: number;
  proRataMonths: number;
  purchasePrice: number;
  status: string;
}

interface ItemRow {
  id: string;
  batteryItemId?: number;
  item: string;
  itemCode: string;
  shortName: string;
  hsnCode: string;
  taxSlab: string;
  batteryType: string;
  technology: string;
  voltage: string;
  capacityAh: string;
  cca: string;
  terminalPosition: string;
  warrantyMonths: string;
  proRataMonths: string;
  serialNo: string;
  qty: number;
  ratePer: string;
  gstPercent: string;
  amount: string;
  saved: boolean;
  inwardStatus: "Pending" | "Inward";
}

interface PartyOption {
  id: string;
  name: string;
  mobile: number;
  stateCode: string;
  openingBalance: number;
}

interface NewAccountData {
  accountName: string;
  mobile: string;
  country: string;
  countryCode: string;
  state: string;
  stateCode: string;
  district: string;
  city: string;
  address: string;
  panCard: string;
  aadharCard: string;
  group: string;
  openingBalance: string;
  drCr: string;
}

type TermsType = "Credit" | "Cash" | "Bank";

type PaymentMode = "UPI" | "NEFT" | "RTGS" | "IMPS" | "CHEQUE" | "CARD";

interface BankDetailsData {
  paymentMode: PaymentMode | "UPI";
  chequeNo: string;
  chequeDate: string;
  clearDate: string;
  narration: string;
}

const emptyBankDetails: BankDetailsData = {
  paymentMode: "UPI",
  chequeNo: "",
  chequeDate: "",
  clearDate: "",
  narration: "",
};

const paymentModeOptions: { label: string; value: PaymentMode }[] = [
  { label: "UPI", value: "UPI" },
  { label: "NEFT", value: "NEFT" },
  { label: "RTGS", value: "RTGS" },
  { label: "IMPS", value: "IMPS" },
  { label: "CHEQUE", value: "CHEQUE" },
  { label: "CARD", value: "CARD" },
];

const termsOptions = [
  { label: "Credit", value: "Credit" },
  { label: "Cash", value: "Cash" },
  { label: "Bank", value: "Bank" },
];

let rowIdSeq = 1;
const nextRowId = () => `row-${rowIdSeq++}`;

// ---------- Main component ----------
const DEFAULT_QTY = 1;

const emptyDraft = (): ItemRow => ({
  id: nextRowId(),
  batteryItemId: undefined,
  item: "",
  itemCode: "",
  shortName: "",
  hsnCode: "",
  taxSlab: "",
  batteryType: "",
  technology: "",
  voltage: "",
  capacityAh: "",
  cca: "",
  terminalPosition: "",
  warrantyMonths: "",
  proRataMonths: "",
  serialNo: "",
  qty: DEFAULT_QTY,
  ratePer: "",
  gstPercent: "",
  amount: "",
  saved: false,
  inwardStatus: "Pending",
});

const emptyAccount: NewAccountData = {
  accountName: "",
  mobile: "",
  country: "",
  countryCode: "",
  state: "",
  stateCode: "",
  district: "",
  city: "",
  address: "",
  panCard: "",
  aadharCard: "",

  group: "",
  openingBalance: "",
  drCr: "",
};

const SideDrawer: React.FC<{
  show: boolean;
  onClose: () => void;
  title: string;
  widthClass?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}> = ({ show, onClose, title, widthClass = "max-w-2xl", footer, children }) => (
  <Transition appear show={show} as={Fragment}>
    <Dialog as="div" className="relative z-[100]" onClose={onClose}>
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
        <DialogPanel
          className={`dark:bg-dark-700 fixed top-0 right-0 flex h-full w-full ${widthClass} transform-gpu flex-col bg-white shadow-2xl transition-transform duration-200`}
        >
          <div className="bg-primary-600 dark:bg-primary-700 flex items-center justify-between px-5 py-4">
            <h2 className="text-lg font-semibold text-white">{title}</h2>
            <Button
              onClick={onClose}
              variant="flat"
              isIcon
              className="size-8 rounded-full text-white hover:bg-white/10 hover:text-white focus:bg-white/10 active:bg-white/20"
              type="button"
            >
              <XMarkIcon className="size-5" />
            </Button>
          </div>

          <div className="grow overflow-y-auto p-5">{children}</div>

          {footer && (
            <div className="dark:border-dark-500 flex items-center justify-end gap-3 border-t border-gray-200 p-5">
              {footer}
            </div>
          )}
        </DialogPanel>
      </TransitionChild>
    </Dialog>
  </Transition>
);
const TractorPurchaseBill: React.FC<TractorPurchaseBillProps> = ({
  onBack,
  // onSaved,
}) => {
  const navigate = useNavigate();
  const { id } = useParams();

  const isEdit = !!id;
  const [date, setDate] = useState(() => {
    const today = new Date();

    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
      2,
      "0",
    )}-${String(today.getDate()).padStart(2, "0")}`;
  });
  const [billNo, setBillNo] = useState("");
  const [terms, setTerms] = useState<TermsType>("Credit");
  const [cashAccount, setCashAccount] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [partyId, setPartyId] = useState("");
  const [parties, setParties] = useState<PartyOption[]>([]);
  // const [billNo] = useState("p/V/25-26/001");
  const [purchaseBillNo, setPurchaseBillNo] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [purchaseLocation, setPurchaseLocation] = useState("Main Branch");
  const [dueDate, setDueDate] = useState("");
  const [narration, setNarration] = useState("");
  const [rows, setRows] = useState<ItemRow[]>([]);
  const [draft, setDraft] = useState<ItemRow>(emptyDraft());
  const [vehicleModalOpen, setVehicleModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [freightCharge, setFreightCharge] = useState("");
  const [insurance, setInsurance] = useState("");
  const [otherCharge, setOtherCharge] = useState("");
  const [roundAmount, setRoundAmount] = useState("");
  const [billVerify, setBillVerify] = useState<"not_verify" | "verify">(
    "not_verify",
  );
  const [vehicleSearch, setVehicleSearch] = useState("");
  // const [draftErrors, setDraftErrors] = useState<Record<string, string>>({});
  // Account form state
  const [accountForm, setAccountForm] = useState<NewAccountData>(emptyAccount);
  const [accountTouched, setAccountTouched] = useState(false);
  const [cashAccounts, setCashAccounts] = useState<any[]>([]);
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);
  const [bankDetailsModalOpen, setBankDetailsModalOpen] = useState(false);
  const [bankDetails, setBankDetails] =
    useState<BankDetailsData>(emptyBankDetails);
  const [bankDetailsTouched, setBankDetailsTouched] = useState(false);
  const [vehicleOptions, setVehicleOptions] = useState<VehicleOption[]>([]);
  const companyId = Number(localStorage.getItem("companyId"));

  const financialYearId = Number(localStorage.getItem("financialYearId"));
  const updateBankDetails = (key: keyof BankDetailsData, value: string) =>
    setBankDetails((b) => ({ ...b, [key]: value }));
  const [accountErrors, setAccountErrors] = useState<
    Partial<Record<keyof NewAccountData, string>>
  >({});
  const selectedGroup = accountForm.group;
  const isCreditorGroup =
    accountForm.group === "Sundry Creditors" ||
    accountForm.group === "Sundry Creditor (internal)";
  const groupOptions = [
    { label: "Supplier", value: "Supplier" },
    { label: "Sundry Creditors", value: "Sundry Creditors" },
    {
      label: "Sundry Creditor (internal)",
      value: "Sundry Creditor (internal)",
    },
  ];

  const drCrOptions = [
    { label: "Dr", value: "Dr" },
    { label: "Cr", value: "Cr" },
  ];
  const [company, setCompany] = useState<any>(null);

  const getCompany = async () => {
    try {
      const res = await apiHelper.get("/company");

      const companies = Array.isArray(res.data?.data)
        ? res.data.data
        : Array.isArray(res.data)
          ? res.data
          : [];

      const selectedCompany = companies.find(
        (item: any) => Number(item.id) === Number(companyId),
      );

      if (!selectedCompany) {
        toast.error("Selected company was not found");
        return;
      }

      setCompany(selectedCompany);
    } catch (error) {
      console.error(error);
    }
  };

  const getBatteryItems = async () => {
    try {
      const res = await apiHelper.get("/battery-items/active");

      const items = (res.data || []).filter(
        (item: any) => String(item.status).toUpperCase() === "ACTIVE",
      );

      setVehicleOptions(
        items.map((item: any) => ({
          id: item.id,
          itemName: item.batteryName,
          brandName: item.batteryBrand?.brandName || "",
          itemCode: item.itemCode,
          shortName: item.shortName || "",
          hsnCode: item.hsnCode || "",
          taxSlab: item.taxSlab != null ? String(item.taxSlab) : "0",
          batteryType: item.batteryType || "",
          technology: item.technology || "",
          voltage: item.voltage || "",
          capacityAh: item.capacityAh || 0,
          cca: item.cca || 0,
          terminalPosition: item.terminalPosition || "",
          warrantyMonths: item.warrantyMonths || 0,
          proRataMonths: item.proRataMonths || 0,
          purchasePrice: item.purchasePrice || 0,
          status: item.status,
        })),
      );
    } catch (err) {
      console.log(err);
    }
  };

  const handleSaveBankDetails = () => {
    setBankDetailsTouched(true);
    if (!bankDetails.paymentMode) return;
    if (
      bankDetails.paymentMode === "CHEQUE" &&
      (!bankDetails.chequeNo.trim() || !bankDetails.chequeDate.trim())
    ) {
      return;
    }
    setBankDetailsModalOpen(false);
    setBankDetailsTouched(false);
  };

  const handleCancelBankDetails = () => {
    setBankDetailsModalOpen(false);

    setBankDetailsTouched(false);
  };

  // ─── Dynamic Location Data ──────────────────────────────────────────────────
  const countryOptions = useMemo(() => {
    return Country.getAllCountries().map((c) => ({
      value: c.isoCode,
      label: c.name,
    }));
  }, []);

  const stateOptions = useMemo(() => {
    if (!accountForm.countryCode) return [];
    return State.getStatesOfCountry(accountForm.countryCode).map((s) => ({
      value: s.isoCode,
      label: s.name,
    }));
  }, [accountForm.countryCode]);

  const cityOptions = useMemo(() => {
    if (!accountForm.countryCode || !accountForm.stateCode) return [];
    return City.getCitiesOfState(
      accountForm.countryCode,
      accountForm.stateCode,
    ).map((c) => ({
      value: c.name,
      label: c.name,
    }));
  }, [accountForm.countryCode, accountForm.stateCode]);
  const selectedParty = parties.find((p) => p.id === partyId);

  const isSameState = company?.stateCode === selectedParty?.stateCode;
  // Use cityOptions for district as well

  const isPartySelected = !!partyId;
  const districtOptions = cityOptions;
  const formatLocalDate = (date: Date | null): string => {
    if (!date) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const parseLocalDate = (dateStr: string): Date | undefined => {
    if (!dateStr) return undefined;
    return new Date(dateStr + "T00:00:00");
  };
  // ----- derived totals -----
  // const totalQuantity = rows.reduce((sum, r) => sum + (Number(r.qty) || 0), 0);
  // const totalAmount = rows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  // const freightNum = Number(freightCharge) || 0;
  // const insuranceNum = Number(insurance) || 0;
  // const otherNum = Number(otherCharge) || 0;
  // const roundNum = Number(roundAmount) || 0;
  // const freightInsuranceOther = freightNum + insuranceNum + otherNum;
  // const newTaxableValue = totalAmount + freightInsuranceOther;
  // const grandTotal = newTaxableValue + roundNum;
  const totalQuantity = rows.reduce((sum, r) => sum + Number(r.qty || 0), 0);

  const totalAmount = rows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  const totalPurchasePrice = rows.reduce(
    (sum, r) => sum + Number(r.ratePer) * Number(r.qty || 1),
    0,
  );
  const freightNum = Number(freightCharge) || 0;
  const insuranceNum = Number(insurance) || 0;
  const otherNum = Number(otherCharge) || 0;
  const roundNum = Number(roundAmount) || 0;

  const freightInsuranceOther = freightNum + insuranceNum + otherNum;

  // Purchase value (Without GST)
  const totalValue = rows.reduce(
    (sum, r) => sum + Number(r.ratePer) * Number(r.qty || 1),
    0,
  );

  let totalGST = 0;
  let totalOtherCharges = 0;
  let totalNetAmount = 0;

  rows.forEach((r) => {
    const purchasePrice = Number(r.ratePer) * Number(r.qty || 1);

    let otherChargesAmount = 0;

    if (freightInsuranceOther > 0 && totalValue > 0) {
      otherChargesAmount = (purchasePrice / totalValue) * freightInsuranceOther;
    }

    const taxableAmount = purchasePrice + otherChargesAmount;

    const gstAmount = isPartySelected
      ? (taxableAmount * Number(r.gstPercent || 0)) / 100
      : 0;

    totalGST += gstAmount;
    totalOtherCharges += otherChargesAmount;
    totalNetAmount += taxableAmount + gstAmount;
  });

  // Taxable value after adding charges
  const newTaxableValue = totalValue + totalOtherCharges;

  // State-wise GST
  const totalCgst =
    isPartySelected && isSameState ? Number((totalGST / 2).toFixed(2)) : 0;

  const totalSgst =
    isPartySelected && isSameState ? Number((totalGST / 2).toFixed(2)) : 0;

  const totalIgst =
    isPartySelected && !isSameState ? Number(totalGST.toFixed(2)) : 0;

  // Grand Total
  const grandTotal = Number(
    (totalValue + totalOtherCharges + totalGST + roundNum).toFixed(2),
  );
  const getAccounts = async () => {
    try {
      const res = await apiHelper.get("/accounts");

      const accounts = res.data || [];

      setCashAccounts(
        accounts.filter(
          (acc: any) =>
            acc.group === "Cash-in-Hand" || acc.group === "Cash Account",
        ),
      );

      setBankAccounts(
        accounts.filter(
          (acc: any) =>
            acc.group === "Bank Accounts" || acc.group === "Bank Account",
        ),
      );
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getAccounts();
    getCompany();
  }, []);
  const partyOptions = parties.map((p) => ({
    label: p.name,
    mobile: p.mobile,
    openingBalance: p.openingBalance,
    displayName: `${p.name} (${p.mobile})`,
    value: p.id,
  }));
  const fmt = (n: number) =>
    n.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const updateDraft = (key: keyof ItemRow, value: string | number) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const filteredVehicles = useMemo(() => {
    if (!vehicleSearch.trim()) return vehicleOptions;

    const q = vehicleSearch.toLowerCase();

    return vehicleOptions.filter((v) =>
      `${v.itemName} ${v.brandName} ${v.itemCode} ${v.batteryType} ${v.technology} ${v.voltage}`
        .toLowerCase()
        .includes(q),
    );
  }, [vehicleSearch, vehicleOptions]);

  const handleVehicleSelect = (v: VehicleOption) => {
    const qty = 1;
    const rate = Number(v.purchasePrice);
    const gstPercent = Number(v.taxSlab);
    const taxable = rate * qty;
    const gstAmount = (taxable * gstPercent) / 100;
    const amount = taxable + gstAmount;

    setDraft({
      ...emptyDraft(),
      batteryItemId: v.id,
      item: v.itemName,
      itemCode: v.itemCode,
      shortName: v.shortName,
      hsnCode: v.hsnCode,
      taxSlab: v.taxSlab,
      batteryType: v.batteryType,
      technology: v.technology,
      voltage: v.voltage,
      capacityAh: String(v.capacityAh || ""),
      cca: String(v.cca || ""),
      terminalPosition: v.terminalPosition,
      warrantyMonths: String(v.warrantyMonths || ""),
      proRataMonths: String(v.proRataMonths || ""),
      qty,
      ratePer: String(rate),
      gstPercent: String(gstPercent),
      amount: String(amount),
    });

    setVehicleModalOpen(false);
    setVehicleSearch("");
  };

  const saveDraftRow = () => {
    if (!draft.item.trim()) {
      toast.warning("Please select or enter a Battery Name");
      return;
    }
    if (!draft.itemCode.trim()) {
      toast.warning("Please enter Item Code");
      return;
    }

    // ✅ Serial No is required
    const serial = draft.serialNo?.trim();
    if (!serial) {
      toast.warning("Please enter Serial No");
      return;
    }

    // ✅ Duplicate Serial No check inside this purchase
    const serialExists = rows.some(
      (r) => r.serialNo.trim().toLowerCase() === serial.toLowerCase(),
    );
    if (serialExists) {
      toast.warning(`Serial No "${serial}" is already added in this purchase`);
      return;
    }

    if (!draft.qty || draft.qty < 1) {
      toast.warning("Please enter a valid Quantity (minimum 1)");
      return;
    }
    if (!draft.ratePer.trim()) {
      toast.warning("Please enter Rate Per");
      return;
    }
    if (!draft.gstPercent.trim()) {
      toast.warning("Please enter GST %");
      return;
    }
    if (!draft.amount.trim()) {
      toast.warning("Please enter Amount");
      return;
    }

    setRows((r) => [...r, { ...draft, serialNo: serial, saved: true }]);
    setDraft(emptyDraft());
    toast.success("Item added successfully!");
  };

  const removeRow = (id: string) =>
    setRows((r) => r.filter((row) => row.id !== id));

  const getAccountError = (field: keyof NewAccountData) => {
    if (!accountTouched) return "";

    switch (field) {
      case "accountName":
        return !accountForm.accountName.trim()
          ? "Account Name is required"
          : "";

      case "group":
        return !accountForm.group ? "Group is required" : "";

      case "openingBalance":
        return isCreditorGroup && !accountForm.openingBalance.trim()
          ? "Opening Balance is required"
          : "";

      case "drCr":
        return isCreditorGroup && !accountForm.drCr
          ? "Dr / Cr is required"
          : "";
      case "mobile":
        if (!accountForm.mobile.trim()) return "Mobile is required";
        if (!/^[0-9]{10}$/.test(accountForm.mobile))
          return "Mobile must be 10 digits";
        return "";

      case "countryCode":
        return !accountForm.countryCode ? "Country is required" : "";

      case "stateCode":
        return !accountForm.stateCode ? "State is required" : "";

      case "district":
        return !accountForm.district ? "District is required" : "";

      case "city":
        return !accountForm.city ? "City is required" : "";

      case "address":
        return !accountForm.address.trim() ? "Address is required" : "";

      default:
        return "";
    }
  };
  const validateField = (field: keyof NewAccountData, value: string) => {
    let error = "";
    const v = value.trim();

    switch (field) {
      case "panCard":
        // Required nahi hai — sirf tab validate karo jab value ho
        if (v && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(v.toUpperCase())) {
          error = "Enter a valid PAN Card number (e.g. ABCDE1234F)";
        }
        break;

      case "aadharCard":
        // Required nahi hai — sirf tab validate karo jab value ho
        if (v && !/^\d{12}$/.test(v)) {
          error = "Enter a valid 12-digit Aadhar Card number";
        }
        break;
    }

    setAccountErrors((prev) => ({
      ...prev,
      [field]: error,
    }));
  };

  const handleCreateAccount = async () => {
    try {
      const required: (keyof NewAccountData)[] = [
        "accountName",
        "mobile",
        "countryCode",
        "stateCode",
        "district",
        "city",
        "address",
        "group",
      ];

      const missing = required.filter((k) => !String(accountForm[k]).trim());

      if (isCreditorGroup) {
        if (!accountForm.openingBalance.trim()) {
          missing.push("openingBalance");
        }
        if (!accountForm.drCr.trim()) {
          missing.push("drCr");
        }
      }

      setAccountTouched(true);

      // ─── Optional format validation (sirf jab value ho) ─────
      let hasFormatError = false;
      const newErrors: any = {};

      const pan = accountForm.panCard.trim().toUpperCase();
      if (pan && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan)) {
        newErrors.panCard = "Enter a valid PAN Card number (e.g. ABCDE1234F)";
        hasFormatError = true;
      }

      const aadhar = accountForm.aadharCard.trim();
      if (aadhar && !/^\d{12}$/.test(aadhar)) {
        newErrors.aadharCard = "Enter a valid 12-digit Aadhar Card number";
        hasFormatError = true;
      }

      if (Object.keys(newErrors).length > 0) {
        setAccountErrors((prev) => ({ ...prev, ...newErrors }));
      }

      // Required missing ya format error — dono me return
      if (missing.length > 0 || hasFormatError) return;

      const res = await apiHelper.post("/accounts", {
        accountName: accountForm.accountName,
        printName: accountForm.accountName,
        mobile: accountForm.mobile,
        country: accountForm.country,
        countryCode: accountForm.countryCode,
        state: accountForm.state,
        stateCode: accountForm.stateCode,
        district: accountForm.district,
        city: accountForm.city,
        address1: accountForm.address,
        panCard: pan || null, // optional → null agar khali
        aadharNo: aadhar || null, // optional → null agar khali
        group: accountForm.group,
        openingBalance: isCreditorGroup
          ? Number(accountForm.openingBalance)
          : 0,

        drCr:
          accountForm.group === "Supplier"
            ? "Cr"
            : isCreditorGroup
              ? accountForm.drCr
              : null,
      });

      const account = res.data;

      if (!account?.id) {
        toast.error("Failed to create account. Invalid response.");
        return;
      }

      const newParty = {
        id: account.id,
        name: account.accountName,
        mobile: Number(accountForm.mobile),
        stateCode: accountForm.stateCode,
        openingBalance: isCreditorGroup
          ? Number(accountForm.openingBalance)
          : 0,
      };

      setParties((prev) => [...prev, newParty]);
      setPartyId(account.id);
      toast.success("Account created successfully!");
      setAccountModalOpen(false);
      setAccountForm(emptyAccount);
      setAccountTouched(false);
      setAccountErrors({}); // errors reset
    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to create account");
    }
  };

  const getParties = async () => {
    try {
      const res = await apiHelper.get("/accounts");

      const accounts = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data)
          ? res.data
          : [];

      const list = accounts
        .filter(
          (acc: any) =>
            acc.group === "Supplier" ||
            acc.group === "Sundry Creditors" ||
            acc.group === "Sundry Creditor (internal)",
        )
        .map((acc: any) => ({
          id: String(acc.id),
          name: acc.accountName,
          mobile: acc.mobile,
          stateCode: acc.stateCode,
          openingBalance: Number(acc.openingBalance) || 0,
        }));

      setParties(list);

      return list;
    } catch (error) {
      console.error("Failed to fetch parties:", error);
      setParties([]);
      return [];
    }
  };

  useEffect(() => {
    const load = async () => {
      await getParties();
      await getBatteryItems();

      if (isEdit) {
        await getPurchase(id!);
      } else {
        getBillNo();
      }
    };

    load();
  }, [id]);

  const getPurchase = async (id: string) => {
    try {
      const res = await apiHelper.get(`/battery-purchases/${id}`);
      const purchase = res.data;

      setBillNo(purchase.billNo || "");
      setPartyId(String(purchase.accountId || ""));
      setPurchaseBillNo(purchase.purchaseBillNo || "");
      setPurchaseDate(
        purchase.purchaseDate ? purchase.purchaseDate.split("T")[0] : "",
      );
      setPurchaseLocation(purchase.purchaseLocation || "Main Branch");
      setDueDate(purchase.dueDate ? purchase.dueDate.split("T")[0] : "");
      setTerms(purchase.terms || "Credit");

      setBankAccount(String(purchase.bankAccountId || ""));
      setCashAccount(String(purchase.cashAccountId || ""));
      setBankDetails({
        paymentMode: purchase.paymentMode || "UPI",
        chequeNo: purchase.chequeNo || "",
        chequeDate: purchase.chequeDate
          ? purchase.chequeDate.split("T")[0]
          : "",
        clearDate: purchase.clearDate ? purchase.clearDate.split("T")[0] : "",
        narration: purchase.bankNarration || "",
      });

      setNarration(purchase.narration || "");
      setFreightCharge(String(purchase.freightCharge ?? ""));
      setInsurance(String(purchase.insurance ?? ""));
      setOtherCharge(String(purchase.otherCharge ?? ""));
      setRoundAmount(String(purchase.roundAmount ?? ""));

      setBillVerify(purchase.status === "VERIFY" ? "verify" : "not_verify");

      setRows(
        (purchase.items || []).map((item: any) => ({
          id: String(item.id),
          batteryItemId: item.batteryItemId ?? undefined,
          item: item.itemName || "",
          itemCode: item.itemCode || "",
          shortName: item.shortName || "",
          hsnCode: item.hsnCode || "",
          taxSlab: item.taxSlab || "",
          batteryType: item.batteryType || "",
          technology: item.technology || "",
          voltage: item.voltage || "",
          capacityAh: item.capacityAh != null ? String(item.capacityAh) : "",
          cca: item.cca != null ? String(item.cca) : "",
          terminalPosition: item.terminalPosition || "",
          warrantyMonths:
            item.warrantyMonths != null ? String(item.warrantyMonths) : "",
          proRataMonths:
            item.proRataMonths != null ? String(item.proRataMonths) : "",
          serialNo: item.serialNo || "",
          qty: item.qty,
          ratePer: String(item.ratePer),
          gstPercent: String(item.gstPercent),
          amount: String(item.amount),
          saved: true,
          inwardStatus: item.status || "Pending",
        })),
      );
    } catch (err) {
      console.error("Failed to fetch battery purchase:", err);
    }
  };

  const updateAccountForm = (key: keyof NewAccountData, value: string) => {
    setAccountForm((f) => ({ ...f, [key]: value }));
  };

  const handleSave = async () => {
    if (!companyId || !financialYearId) {
      toast.error("Company or financial year is not selected");
      return;
    }
    if (!purchaseBillNo.trim()) {
      toast.error("Purchase Bill No is required");
      return;
    }
    if (!partyId) {
      toast.error("Please select Party Name");
      return;
    }

    if (rows.length === 0) {
      toast.error("Please add at least one battery item");
      return;
    }

    if (terms === "Cash" && !cashAccount) {
      toast.error("Please select Cash Account");
      return;
    }

    if (terms === "Bank" && !bankAccount) {
      toast.error("Please select Bank Account");
      return;
    }
    try {
      const payload = {
        companyId,
        financialYearId,
        accountId: partyId,
        purchaseDate: purchaseDate || date,
        purchaseBillNo,
        purchaseLocation,
        dueDate,
        terms,
        narration,
        bankAccountId: bankAccount,
        cashAccountId: cashAccount,
        paymentMode: bankDetails.paymentMode,
        chequeNo: bankDetails.chequeNo,
        chequeDate: bankDetails.chequeDate,
        clearDate: bankDetails.clearDate,
        bankNarration: bankDetails.narration,
        freightCharge,
        insurance,
        otherCharge,
        roundAmount,
        totalQty: totalQuantity,
        totalAmount: totalPurchasePrice,
        grandTotal,
        cgst: totalCgst,
        sgst: totalSgst,
        igst: totalIgst,
        items: rows.map((r) => ({
          batteryItemId: r.batteryItemId,
          itemName: r.item,
          itemCode: r.itemCode,
          shortName: r.shortName,
          hsnCode: r.hsnCode,
          taxSlab: r.taxSlab,
          batteryType: r.batteryType,
          technology: r.technology,
          voltage: r.voltage,
          capacityAh: r.capacityAh ? Number(r.capacityAh) : null,
          cca: r.cca ? Number(r.cca) : null,
          terminalPosition: r.terminalPosition,
          warrantyMonths: r.warrantyMonths ? Number(r.warrantyMonths) : null,
          proRataMonths: r.proRataMonths ? Number(r.proRataMonths) : null,
          serialNo: r.serialNo || null,
          qty: Number(r.qty),
          ratePer: Number(r.ratePer),
          gstPercent: Number(r.gstPercent),
          amount: Number(r.amount),
        })),
      };

      let savedId: number | undefined = undefined;

      if (isEdit) {
        await apiHelper.put(`/battery-purchases/${id}`, payload);
        toast.success("Battery Purchase Updated Successfully");
        savedId = Number(id);
      } else {
        const res = await apiHelper.post("/battery-purchases", payload);
        savedId = res?.data?.id;
        toast.success("Battery Purchase Saved Successfully");
      }

      if (billVerify === "verify" && savedId) {
        await apiHelper.put(`/battery-purchases/${savedId}/verify`, null);
        toast.success("Purchase Verified Successfully");
      }

      navigate("/battery/battery-purchase");
      await getBillNo();
      setRows([]);
      setPurchaseBillNo("");
      setNarration("");
      setFreightCharge("");
      setInsurance("");
      setOtherCharge("");
      setRoundAmount("");
    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to save purchase");
    }
  };

  const handleVerify = async () => {
    try {
      await apiHelper.put(`/battery-purchases/${id}/verify`, null);
      setBillVerify("verify");
      toast.success("Purchase Verified Successfully");
    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to verify purchase");
    }
  };

  const handleBack = () => {
    if (onBack) onBack();
    else navigate("/battery/battery-purchase");
  };

  const getBillNo = async () => {
    try {
      const res = await apiHelper.get(
        `/battery-purchases/generate-bill-no?companyId=${companyId}&financialYearId=${financialYearId}`,
      );
      setBillNo(res.billNo || "");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="bg-white shadow-sm dark:bg-gray-800">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-3 border-b border-gray-200 px-4 py-3 sm:flex-row sm:items-center sm:px-6 sm:py-4 dark:border-gray-700">
          <h1 className="text-lg font-bold text-blue-600 underline sm:text-xl dark:text-blue-400">
            Battery Purchase Bill
          </h1>
          <button
            onClick={handleBack}
            className="bg-primary-500 hover:bg-primary-600 inline-flex w-full cursor-pointer items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors sm:w-auto sm:px-5"
          >
            <ArrowLeftIcon className="mr-1.5 size-4" />
            Back
          </button>
        </div>

        {/* Top fields */}
        <div className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 sm:gap-4 sm:p-4 md:p-6 lg:grid-cols-4 xl:grid-cols-6">
          <div className="col-span-1">
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Date
            </label>
            <DatePicker
              placeholder="Select Date"
              options={{ disableMobile: true }}
              value={date ? [new Date(date)] : []}
              onChange={(selectedDates: Date[]) => {
                if (selectedDates && selectedDates[0]) {
                  const selectedDate = selectedDates[0];

                  setDate(
                    `${selectedDate.getFullYear()}-${String(
                      selectedDate.getMonth() + 1,
                    ).padStart(2, "0")}-${String(
                      selectedDate.getDate(),
                    ).padStart(2, "0")}`,
                  );
                }
              }}
              className="w-full"
            />
          </div>

          <div className="col-span-1">
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Terms
            </label>
            <Listbox
              data={termsOptions}
              value={
                termsOptions.find((t) => t.value === terms) || termsOptions[0]
              }
              onChange={(val: any) => {
                const selectedTerm = val.value as TermsType;

                setTerms(selectedTerm);

                // Clear Due Date for Cash and Bank
                if (selectedTerm !== "Credit") {
                  setDueDate("");
                }
              }}
              displayField="label"
            />
          </div>

          {terms === "Cash" && (
            <div className="col-span-1">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Cash Account
              </label>

              <Combobox
                data={cashAccounts.map((acc) => ({
                  label: acc.accountName,
                  value: acc.id,
                  mobile: acc.mobile,
                  openingBalance: acc.openingBalance,
                }))}
                value={(() => {
                  const selected = cashAccounts.find(
                    (acc) => Number(acc.id) === Number(cashAccount),
                  );

                  return selected
                    ? {
                        label: selected.accountName,
                        value: selected.id,
                        mobile: selected.mobile,
                        openingBalance: selected.openingBalance,
                      }
                    : null;
                })()}
                onChange={(val: any) => setCashAccount(val.value)}
                displayField="label"
                placeholder="Search Cash Account"
                searchFields={["label", "mobile"]}
                columns={[
                  {
                    header: "Account",
                    field: "label",
                    width: "2fr",
                  },

                  {
                    header: "Opening",
                    field: "openingBalance",
                    width: "1fr",
                  },
                ]}
              />
            </div>
          )}
          {terms === "Bank" && (
            <div className="col-span-1">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Bank Account
              </label>
              <div className="flex w-full items-end gap-2">
                <div className="min-w-0 flex-1">
                  <Combobox
                    data={bankAccounts.map((acc) => ({
                      label: acc.accountName,
                      value: acc.id,
                      mobile: acc.mobile,
                      openingBalance: acc.openingBalance,
                    }))}
                    value={(() => {
                      const selected = bankAccounts.find(
                        (acc) => Number(acc.id) === Number(bankAccount),
                      );

                      return selected
                        ? {
                            label: selected.accountName,
                            value: selected.id,
                            mobile: selected.mobile,
                            openingBalance: selected.openingBalance,
                          }
                        : null;
                    })()}
                    onChange={(val: any) => {
                      setBankAccount(val.value);
                    }}
                    displayField="label"
                    placeholder="Search Bank Account"
                    searchFields={["label", "mobile"]}
                    columns={[
                      {
                        header: "Account",
                        field: "label",
                        width: "2fr",
                      },
                      {
                        header: "Opening",
                        field: "openingBalance",
                        width: "1fr",
                      },
                    ]}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setBankDetailsModalOpen(true)}
                  className="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-lg border border-gray-300 text-blue-600 hover:bg-gray-50 dark:border-gray-600 dark:text-blue-400 dark:hover:bg-gray-700"
                  title="Add Bank Details"
                >
                  <BuildingOffice2Icon className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}

          <div className={terms === "Credit" ? "col-span-2" : "col-span-2"}>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Supplier Name
            </label>
            <div className="flex w-full gap-2">
              <div className="min-w-0 flex-1">
                <Combobox
                  data={partyOptions}
                  value={partyOptions.find((x) => x.value === partyId) || null}
                  onChange={(val: any) => setPartyId(val.value)}
                  displayField="displayName"
                  searchFields={["displayName", "mobile"]}
                  columns={[
                    {
                      header: "Party",
                      field: "displayName",
                      width: "3fr",
                    },
                    {
                      header: "OpeningBalance",
                      field: "openingBalance",
                      width: "1fr",
                    },
                  ]}
                  placeholder="Search Party"
                />
              </div>
              <button
                onClick={() => setAccountModalOpen(true)}
                className="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-lg border border-gray-300 text-xl text-blue-600 hover:bg-gray-50 dark:border-gray-600 dark:text-blue-400 dark:hover:bg-gray-700"
              >
                +
              </button>
            </div>
          </div>
          <div className="col-span-1">
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Bill No.
            </label>
            <Input
              value={billNo}
              readOnly
              className="w-full bg-gray-50 dark:bg-gray-700"
            />
          </div>

          <div className="col-span-1">
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Purchase Bill No
            </label>
            <Input
              placeholder="Enter Purchase Bill No"
              value={purchaseBillNo}
              onChange={(e) => setPurchaseBillNo(e.target.value)}
              className="w-full"
            />
          </div>
        </div>

        {/* Second row */}
        <div className="grid grid-cols-1 gap-3 px-3 pb-3 sm:grid-cols-2 sm:gap-4 sm:px-4 sm:pb-4 md:px-6 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Purchase Date
            </label>
            <DatePicker
              value={purchaseDate ? parseLocalDate(purchaseDate) : undefined}
              options={{ disableMobile: true }}
              onChange={(selectedDates: Date[]) => {
                const val = selectedDates[0];
                if (val instanceof Date && !isNaN(val.getTime())) {
                  setPurchaseDate(formatLocalDate(val));
                }
              }}
              placeholder="Select date..."
              className="w-full"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Purchase Location
            </label>
            <Listbox
              data={[
                { label: "Main Branch", value: "Main Branch" },
                { label: "North Branch", value: "North Branch" },
                { label: "South Branch", value: "South Branch" },
              ]}
              value={{ label: purchaseLocation, value: purchaseLocation }}
              onChange={(val: any) => setPurchaseLocation(val.value)}
              displayField="label"
            />
          </div>
          {terms === "Credit" && (
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Due Date
              </label>
              <DatePicker
                value={dueDate ? parseLocalDate(dueDate) : undefined}
                options={{ disableMobile: true }}
                onChange={(selectedDates: Date[]) => {
                  const val = selectedDates[0];

                  if (val instanceof Date && !isNaN(val.getTime())) {
                    setDueDate(formatLocalDate(val));
                  }
                }}
                placeholder="Select date..."
                className="w-full"
              />
            </div>
          )}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Narration
            </label>
            <Input
              placeholder="Enter Narration"
              value={narration}
              onChange={(e) => setNarration(e.target.value)}
              className="w-full"
            />
          </div>
        </div>

        {/* ========== ITEM TABLE ========== */}

        <div className="px-3 pb-3 sm:px-4 sm:pb-4 md:px-6">
          <div className="mb-3 rounded-lg border border-gray-300 bg-white p-3 md:hidden dark:border-gray-600 dark:bg-gray-800">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <button
                  type="button"
                  onClick={() => setVehicleModalOpen(true)}
                  className="border-primary-600 bg-primary-600 hover:bg-primary-700 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border text-sm font-semibold text-white transition"
                  title="Add Item"
                >
                  <PlusIcon className="h-5 w-5" />
                  Select
                </button>
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
                  Item Name
                </label>
                <Input
                  placeholder="Enter Item Name"
                  value={draft.item}
                  onChange={(e) => updateDraft("item", e.target.value)}
                  className="w-full rounded border border-gray-300 px-2 py-2 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
                  Item Code
                </label>
                <Input
                  placeholder="Enter Code"
                  value={draft.itemCode}
                  readOnly
                  onChange={(e) => updateDraft("itemCode", e.target.value)}
                  className="w-full rounded border border-gray-300 px-2 py-2 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
                  Serial No
                </label>
                <Input
                  placeholder="Enter Serial No"
                  value={draft.serialNo}
                  onChange={(e) => updateDraft("serialNo", e.target.value)}
                  className="w-full rounded border border-gray-300 px-2 py-2 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                />
              </div>

              {/* 2 column fields */}
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
                  Qty
                </label>
                <Input
                  type="number"
                  readOnly
                  min={1}
                  value={draft.qty}
                  onChange={(e) => updateDraft("qty", Number(e.target.value))}
                  className="w-full rounded border border-gray-300 px-2 py-2 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
                  Rate Per
                </label>
                <Input
                  placeholder="Rate"
                  value={draft.ratePer}
                  onChange={(e) => updateDraft("ratePer", e.target.value)}
                  className="w-full rounded border border-gray-300 px-2 py-2 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
                  GST %
                </label>
                <Input
                  placeholder="GST"
                  value={draft.gstPercent}
                  onChange={(e) => updateDraft("gstPercent", e.target.value)}
                  className="w-full rounded border border-gray-300 px-2 py-2 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
                  Amount
                </label>
                <Input
                  placeholder="Amount"
                  value={draft.amount}
                  onChange={(e) => updateDraft("amount", e.target.value)}
                  className="w-full rounded border border-gray-300 px-2 py-2 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                />
              </div>

              {/* Buttons: + left, ✓ right */}
              <div className="col-span-2">
                <button
                  type="button"
                  onClick={saveDraftRow}
                  disabled={!draft.item.trim()}
                  className={`inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg text-sm font-semibold text-white ${
                    draft.item.trim()
                      ? "bg-green-600 hover:bg-green-700"
                      : "cursor-not-allowed bg-gray-300"
                  }`}
                  title="Add"
                >
                  <CheckIcon className="h-5 w-5" />
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* ───────── TABLE (same design) ─────────
              Mobile  : sirf saved rows, horizontal scroll me
              Desktop : draft row bhi table ke andar (pehle jaisa)           */}
          <div className="overflow-x-auto rounded border border-gray-200 dark:border-gray-700">
            <div className="max-h-96 overflow-y-auto md:h-96 md:max-h-none">
              <table className="w-full border-collapse text-sm">
                <thead className="sticky top-0 z-10 bg-gray-100 dark:bg-gray-700">
                  <tr>
                    <th className="min-w-15 border border-gray-500 px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                      ITEM
                    </th>
                    <th className="min-w-47.5 border border-gray-500 px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                      ITEM NAME
                    </th>
                    <th className="min-w-35 border border-gray-500 px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                      ITEM CODE
                    </th>
                    <th className="min-w-32.5 border border-gray-500 px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                      TYPE
                    </th>
                    {/* <th className="min-w-40 border border-gray-500 px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                      TECHNOLOGY
                    </th> */}
                    <th className="min-w-40 border border-gray-500 px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                      VOLTAGE
                    </th>
                    {/* <th className="min-w-40 border border-gray-500 px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                      CAPACITY (Ah)
                    </th>
                    <th className="min-w-40 border border-gray-500 px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                      CCA
                    </th>
                    <th className="min-w-40 border border-gray-500 px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                      TERMINAL
                    </th> */}
                    <th className="min-w-40 border border-gray-500 px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                      SERIAL NO
                    </th>
                    <th className="min-w-20 border border-gray-500 px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                      QTY
                    </th>
                    <th className="min-w-27.5 border border-gray-500 px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                      RATE PER
                    </th>
                    <th className="min-w-22.5 border border-gray-500 px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                      GST %
                    </th>
                    <th className="min-w-30 border border-gray-500 px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                      AMOUNT
                    </th>
                    <th className="min-w-20 border border-gray-500 px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                      ACTION
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {/* Draft row - sirf desktop pe (mobile pe upar wala form use hota hai) */}
                  <tr className="sticky top-9 z-10 hidden md:table-row">
                    <td className="border border-gray-500 px-2 py-1.5 text-center dark:border-gray-500">
                      <button
                        type="button"
                        onClick={() => setVehicleModalOpen(true)}
                        className="border-primary-600 bg-primary-600 hover:bg-primary-700 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border text-white transition"
                        title="Add Item"
                      >
                        <PlusIcon className="h-5 w-5" />
                      </button>
                    </td>
                    <td className="border border-gray-500 px-2 py-1.5 dark:border-gray-500">
                      <Input
                        placeholder="Enter Item Name"
                        value={draft.item}
                        onChange={(e) => updateDraft("item", e.target.value)}
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                      />
                    </td>
                    <td className="border border-gray-500 px-2 py-1.5 dark:border-gray-500">
                      <Input
                        placeholder="Enter Code"
                        value={draft.itemCode}
                        readOnly
                        onChange={(e) =>
                          updateDraft("itemCode", e.target.value)
                        }
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                      />
                    </td>
                    <td className="border border-gray-500 px-2 py-1.5 dark:border-gray-500">
                      <Input
                        placeholder="Battery Type"
                        value={draft.batteryType}
                        onChange={(e) =>
                          updateDraft("batteryType", e.target.value)
                        }
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                      />
                    </td>
                    {/* <td className="border border-gray-500 px-2 py-1.5 dark:border-gray-500">
                      <Input
                        placeholder="Technology"
                        value={draft.technology}
                        onChange={(e) =>
                          updateDraft("technology", e.target.value)
                        }
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                      />
                    </td> */}
                    <td className="border border-gray-500 px-2 py-1.5 dark:border-gray-500">
                      <Input
                        placeholder="Voltage"
                        value={draft.voltage}
                        onChange={(e) => updateDraft("voltage", e.target.value)}
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                      />
                    </td>
                    {/* <td className="border border-gray-500 px-2 py-1.5 dark:border-gray-500">
                      <Input
                        placeholder="Capacity Ah"
                        value={draft.capacityAh}
                        onChange={(e) =>
                          updateDraft("capacityAh", e.target.value)
                        }
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                      />
                    </td>
                     <td className="border border-gray-500 px-2 py-1.5 dark:border-gray-500">
                        <Input
                          placeholder="CCA"
                          value={draft.cca}
                          onChange={(e) => updateDraft("cca", e.target.value)}
                          className="w-full rounded border border-gray-300 px-2 py-1 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                        />
                      </td>
                    <td className="border border-gray-500 px-2 py-1.5 dark:border-gray-500">
                      <Input
                        placeholder="Terminal Position"
                        value={draft.terminalPosition}
                        onChange={(e) =>
                          updateDraft("terminalPosition", e.target.value)
                        }
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                      />
                    </td> */}
                    <td className="border border-gray-500 px-2 py-1.5 dark:border-gray-500">
                      <Input
                        placeholder="Serial No"
                        value={draft.serialNo}
                        onChange={(e) =>
                          updateDraft("serialNo", e.target.value)
                        }
                        className="w-full rounded border ..."
                      />
                    </td>
                    <td className="border border-gray-500 px-2 py-1.5 dark:border-gray-500">
                      <Input
                        type="number"
                        readOnly
                        min={1}
                        value={draft.qty}
                        onChange={(e) =>
                          updateDraft("qty", Number(e.target.value))
                        }
                        className="w-20 rounded border border-gray-300 px-2 py-1 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                      />
                    </td>
                    <td className="border border-gray-500 px-2 py-1.5 dark:border-gray-500">
                      <Input
                        placeholder="Rate"
                        value={draft.ratePer}
                        onChange={(e) => updateDraft("ratePer", e.target.value)}
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                      />
                    </td>
                    <td className="border border-gray-500 px-2 py-1.5 dark:border-gray-500">
                      <Input
                        placeholder="GST"
                        value={draft.gstPercent}
                        onChange={(e) =>
                          updateDraft("gstPercent", e.target.value)
                        }
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                      />
                    </td>
                    <td className="border border-gray-500 px-2 py-1.5 dark:border-gray-500">
                      <Input
                        placeholder="Amount"
                        value={draft.amount}
                        onChange={(e) => updateDraft("amount", e.target.value)}
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm outline-none dark:border-gray-600 dark:bg-gray-800"
                      />
                    </td>
                    <td className="border border-gray-500 px-2 py-1.5 text-center dark:border-gray-500">
                      <button
                        onClick={saveDraftRow}
                        disabled={!draft.item.trim()}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg bg-green-600 text-white ${
                          draft.item.trim()
                            ? "cursor-pointer bg-green-600 hover:bg-green-700"
                            : "cursor-not-allowed bg-gray-300"
                        }`}
                      >
                        <CheckIcon className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>

                  {/* Saved rows */}
                  {rows.map((r, index) => (
                    <tr
                      key={r.id}
                      className={`border-t border-gray-200 dark:border-gray-700 ${
                        index % 2 === 0
                          ? "bg-white dark:bg-gray-800/50"
                          : "bg-gray-50 dark:bg-gray-700/30"
                      }`}
                    >
                      <td className="border border-gray-500 px-3 py-2.5 text-center font-medium text-gray-500 dark:border-gray-500 dark:text-gray-400">
                        {index + 1}
                      </td>
                      <td className="border border-gray-500 px-3 py-2.5 font-medium whitespace-nowrap text-gray-900 dark:border-gray-500 dark:text-gray-200">
                        {r.item}
                      </td>
                      <td className="border border-gray-500 px-3 py-2.5 whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                        {r.itemCode}
                      </td>
                      <td className="border border-gray-500 px-3 py-2.5 font-mono whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                        {r.batteryType}
                      </td>

                      <td className="border border-gray-500 px-3 py-2.5 font-mono whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                        {r.voltage}
                      </td>

                      <td className="border border-gray-500 px-3 py-2.5 font-mono whitespace-nowrap text-gray-700 dark:border-gray-500 dark:text-gray-300">
                        {r.serialNo || "-"}
                      </td>
                      <td className="border border-gray-500 px-3 py-2.5 text-center font-semibold text-gray-900 dark:border-gray-500 dark:text-gray-200">
                        {r.qty}
                      </td>
                      <td className="border border-gray-500 px-3 py-2.5 text-center text-gray-700 dark:border-gray-500 dark:text-gray-300">
                        {r.ratePer}
                      </td>
                      <td className="border border-gray-500 px-3 py-2.5 text-center text-gray-700 dark:border-gray-500 dark:text-gray-300">
                        {r.gstPercent}%
                      </td>
                      <td className="border border-gray-500 px-3 py-2.5 text-center font-semibold text-gray-900 dark:border-gray-500 dark:text-gray-200">
                        ₹{r.ratePer}
                      </td>
                      <td className="border border-gray-500 px-3 py-2.5 text-center dark:border-gray-500">
                        <button
                          disabled={r.inwardStatus === "Inward"}
                          onClick={() => removeRow(r.id)}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${
                            r.inwardStatus === "Inward"
                              ? "cursor-not-allowed bg-gray-400 text-white"
                              : "cursor-pointer border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                          }`}
                        >
                          <XMarkIcon className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {/* Empty state */}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={11} className="py-12 text-center">
                        <div className="flex flex-col items-center justify-center gap-3">
                          <img
                            src={emptyStateImage}
                            alt="No items added"
                            className="max-h-32 w-auto opacity-60 sm:max-h-40"
                            onError={(e) => {
                              const target = e.currentTarget;
                              target.style.display = "none";
                              const parent = target.parentElement;
                              if (parent) {
                                const emoji = document.createElement("div");
                                emoji.className = "text-5xl opacity-60";
                                emoji.textContent = "📦";
                                parent.insertBefore(emoji, parent.firstChild);
                              }
                            }}
                          />
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            No items added yet. Click{" "}
                            <span className="font-semibold text-blue-600">
                              {" "}
                              Add
                            </span>{" "}
                            to add items.
                          </span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          {/* Totals */}
          <div className="mt-4 flex flex-col justify-between gap-2 border-t border-gray-200 pt-4 text-sm font-semibold text-gray-700 sm:flex-row dark:border-gray-700 dark:text-gray-300">
            <span>
              Total Quantity:{" "}
              <span className="font-bold text-gray-900 dark:text-white">
                {totalQuantity}
              </span>
            </span>
            <span>
              Total Amount:{" "}
              <span className="font-bold text-gray-900 dark:text-white">
                ₹{fmt(totalPurchasePrice)}
              </span>
            </span>
          </div>
        </div>

        {/* Charges and summary */}
        <div className="grid grid-cols-1 gap-4 px-3 pb-4 sm:px-4 sm:pb-6 md:px-6 lg:grid-cols-5">
          {/* Charges Section - takes 3 columns */}
          <div className="lg:col-span-3">
            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800/50">
              <h3 className="mb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                Additional Charges
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
                    Freight Charge
                  </label>
                  <Input
                    placeholder="Enter freight"
                    value={freightCharge}
                    onChange={(e) => setFreightCharge(e.target.value)}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
                    Insurance
                  </label>
                  <Input
                    placeholder="Enter insurance"
                    value={insurance}
                    onChange={(e) => setInsurance(e.target.value)}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
                    Other Charge
                  </label>
                  <Input
                    placeholder="Enter other charge"
                    value={otherCharge}
                    onChange={(e) => setOtherCharge(e.target.value)}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
                    Round Amount
                  </label>
                  <Input
                    placeholder="Enter round amount"
                    value={roundAmount}
                    onChange={(e) => setRoundAmount(e.target.value)}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Bill Verify Radio Buttons */}
              <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-gray-200 pt-4 dark:border-gray-700">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Bill Status:
                </span>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <Radio
                    checked={billVerify === "not_verify"}
                    onChange={() => setBillVerify("not_verify")}
                  />
                  <span className="text-gray-600 dark:text-gray-400">
                    Not Verify
                  </span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <Radio
                    checked={billVerify === "verify"}
                    onChange={() => setBillVerify("verify")}
                  />
                  <span className="text-gray-600 dark:text-gray-400">
                    Verify
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Summary Section - takes 2 columns */}
          <div className="lg:col-span-2">
            <div className="rounded-lg border border-gray-200 bg-gradient-to-br from-blue-50 to-white p-4 shadow-sm dark:border-gray-700 dark:from-gray-800 dark:to-gray-800/50">
              <h3 className="mb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                Bill Summary
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between border-b border-gray-200/60 pb-2 dark:border-gray-700/60">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Total Value
                  </span>
                  <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                    ₹{fmt(totalPurchasePrice)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-gray-200/60 pb-2 dark:border-gray-700/60">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Freight + Insurance + Other
                  </span>
                  <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                    ₹{fmt(freightInsuranceOther)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-gray-200/60 pb-2 dark:border-gray-700/60">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    New Taxable Value
                  </span>
                  <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                    ₹{fmt(newTaxableValue)}
                  </span>
                </div>
                {/* GST */}
                {isPartySelected &&
                  (isSameState ? (
                    <>
                      {/* CGST */}
                      <div className="flex items-center justify-between border-b border-gray-200/60 pb-2 dark:border-gray-700/60">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          CGST
                        </span>
                        <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                          ₹{fmt(totalCgst)}
                        </span>
                      </div>

                      {/* SGST */}
                      <div className="flex items-center justify-between border-b border-gray-200/60 pb-2 dark:border-gray-700/60">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          SGST
                        </span>
                        <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                          ₹{fmt(totalSgst)}
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* IGST */}
                      <div className="flex items-center justify-between border-b border-gray-200/60 pb-2 dark:border-gray-700/60">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          IGST
                        </span>
                        <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                          ₹{fmt(totalIgst)}
                        </span>
                      </div>
                    </>
                  ))}
                <div className="flex items-center justify-between rounded-lg bg-blue-600/10 p-2 dark:bg-blue-500/20">
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    Grand Total
                  </span>
                  <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    ₹{fmt(grandTotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-center px-3 pb-4 sm:px-4 sm:pb-6">
          <button
            onClick={handleSave}
            className="bg-primary-500 hover:bg-primary-500 w-full cursor-pointer rounded-lg px-8 py-2.5 text-sm font-bold text-white transition-colors sm:w-auto sm:px-12 sm:py-3"
          >
            {isEdit ? "Update" : "Save"}
          </button>
        </div>
      </div>

      {/* ========== RIGHT SIDE DRAWER MODALS ========== */}

      {/* Vehicle Details - Right Drawer */}
      <SideDrawer
        show={vehicleModalOpen}
        onClose={() => {
          setVehicleModalOpen(false);
          setVehicleSearch("");
        }}
        title="Vehicle Details"
        widthClass="max-w-[1600px]"
      >
        <div className="relative mb-4">
          <MagnifyingGlassIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            placeholder="Search vehicles..."
            value={vehicleSearch}
            onChange={(e) => setVehicleSearch(e.target.value)}
            className="dark:border-dark-500 dark:bg-dark-800 w-full rounded-lg border border-gray-300 bg-white px-4 py-2 pl-10 text-sm outline-none"
          />
        </div>

        <div className="dark:border-dark-500 overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="dark:bg-dark-600 bg-gray-100 text-left whitespace-nowrap">
                <th className="w-12 p-2">#</th>
                <th className="p-2">Battery Name</th>
                <th className="p-2">Brand</th>
                <th className="p-2">Item Code</th>
                <th className="p-2">Short Name</th>
                <th className="p-2">HSN</th>
                <th className="p-2">GST</th>
                <th className="p-2">Type</th>
                <th className="p-2">Technology</th>
                <th className="p-2">Voltage</th>
                <th className="p-2">Capacity</th>
                <th className="p-2">CCA</th>
                <th className="p-2">Terminal</th>
                <th className="p-2">Warranty</th>
                <th className="p-2">Pro-Rata</th>
                <th className="p-2">Purchase Price</th>
                <th className="p-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredVehicles.map((v) => (
                <tr
                  key={v.id}
                  className="dark:border-dark-500 border-t border-gray-200 whitespace-nowrap"
                >
                  <td className="p-2 text-center">
                    <button
                      onClick={() => handleVehicleSelect(v)}
                      className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded bg-green-600 text-white hover:bg-green-700"
                    >
                      ✓
                    </button>
                  </td>
                  <td className="p-2">{v.itemName}</td>
                  <td className="p-2">{v.brandName}</td>
                  <td className="p-2">{v.itemCode}</td>
                  <td className="p-2">{v.shortName}</td>
                  <td className="p-2">{v.hsnCode}</td>
                  <td className="p-2">{v.taxSlab}%</td>
                  <td className="p-2">{v.batteryType}</td>
                  <td className="p-2">{v.technology}%</td>
                  <td className="p-2">{v.voltage}</td>
                  <td className="p-2">{v.capacityAh}</td>
                  <td className="p-2">{v.cca}</td>
                  <td className="p-2">{v.terminalPosition}</td>
                  <td className="p-2">{v.warrantyMonths}M</td>
                  <td className="p-2">{v.proRataMonths}M</td>
                  <td className="p-2">{v.purchasePrice}</td>
                  <td className="p-2">{v.status}</td>
                </tr>
              ))}
              {filteredVehicles.length === 0 && (
                <tr>
                  <td colSpan={14} className="p-4 text-center text-gray-500">
                    No vehicles match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SideDrawer>
      {/* Bank Details - Right Drawer */}
      <SideDrawer
        show={bankDetailsModalOpen}
        onClose={handleCancelBankDetails}
        title="Bank Details"
        widthClass="max-w-lg"
        footer={
          <>
            <Button
              variant="outlined"
              color="neutral"
              type="button"
              onClick={handleCancelBankDetails}
              className="h-10 w-1/2"
            >
              Cancel
            </Button>
            <Button
              color="primary"
              type="button"
              onClick={handleSaveBankDetails}
              className="h-10 w-1/2"
            >
              Add Bank Details
            </Button>
          </>
        }
      >
        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Payment Mode <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
            {paymentModeOptions.map((opt) => (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-2 text-sm text-gray-800 dark:text-gray-200"
              >
                <input
                  type="radio"
                  name="paymentMode"
                  checked={bankDetails.paymentMode === opt.value}
                  onChange={() => updateBankDetails("paymentMode", opt.value)}
                />
                {opt.label}
              </label>
            ))}
          </div>
          {bankDetailsTouched && !bankDetails.paymentMode && (
            <p className="mt-1 text-xs text-red-500">
              Please select a payment mode.
            </p>
          )}
        </div>

        {bankDetails.paymentMode === "CHEQUE" && (
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Cheque No <span className="text-red-500">*</span>
              </label>
              <Input
                placeholder="Enter Cheque No"
                value={bankDetails.chequeNo}
                onChange={(e) => updateBankDetails("chequeNo", e.target.value)}
                className={`w-full ${bankDetailsTouched && !bankDetails.chequeNo.trim() ? "border-red-500" : ""}`}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Cheque Date <span className="text-red-500">*</span>
              </label>
              <DatePicker
                value={
                  bankDetails.chequeDate
                    ? parseLocalDate(bankDetails.chequeDate)
                    : undefined
                }
                options={{ disableMobile: true }}
                onChange={(selectedDates: Date[]) => {
                  updateBankDetails(
                    "chequeDate",
                    formatLocalDate(selectedDates[0] || null),
                  );
                }}
                placeholder="Select date..."
                className={`w-full ${
                  bankDetailsTouched && !bankDetails.chequeDate.trim()
                    ? "border-red-500"
                    : ""
                }`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Clear Date
              </label>
              <DatePicker
                value={
                  bankDetails.clearDate
                    ? parseLocalDate(bankDetails.clearDate)
                    : undefined
                }
                options={{ disableMobile: true }}
                onChange={(selectedDates: Date[]) => {
                  updateBankDetails(
                    "clearDate",
                    formatLocalDate(selectedDates[0] || null),
                  );
                }}
                placeholder="Select date..."
                className="w-full"
              />
            </div>
          </div>
        )}

        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Narration
          </label>
          <textarea
            placeholder="Enter Narration"
            value={bankDetails.narration}
            onChange={(e) => updateBankDetails("narration", e.target.value)}
            rows={3}
            className="dark:border-dark-500 dark:bg-dark-800 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 dark:text-gray-100"
          />
        </div>
      </SideDrawer>
      {/* Create Account - Right Drawer WITH DYNAMIC LOCATION */}
      <SideDrawer
        show={accountModalOpen}
        onClose={() => {
          setAccountModalOpen(false);
          setAccountForm(emptyAccount);
          setAccountTouched(false);
        }}
        title="Create Account"
        widthClass="max-w-3xl"
        footer={
          <>
            <Button
              variant="outlined"
              color="neutral"
              type="button"
              onClick={() => {
                setAccountModalOpen(false);
                setAccountForm(emptyAccount);
                setAccountTouched(false);
              }}
              className="h-10 w-1/2"
            >
              Cancel
            </Button>
            <Button
              color="primary"
              type="button"
              onClick={handleCreateAccount}
              className="h-10 w-1/2"
            >
              Create Account
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          {/* Account Name */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 sm:text-sm dark:text-gray-300">
              Account Name <span className="text-red-500">*</span>
            </label>
            <Input
              placeholder="Enter Account Name"
              value={accountForm.accountName}
              onChange={(e) => updateAccountForm("accountName", e.target.value)}
              className={`w-full ${accountTouched && !accountForm.accountName.trim() ? "border-red-500" : ""}`}
            />
            {getAccountError("accountName") && (
              <p className="mt-1 text-xs text-red-500">
                {getAccountError("accountName")}
              </p>
            )}
          </div>

          {/* Group */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 sm:text-sm dark:text-gray-300">
              Group
            </label>
            <Listbox
              data={groupOptions}
              value={
                groupOptions.find((x) => x.value === accountForm.group) || null
              }
              onChange={(val: any) =>
                updateAccountForm("group", val?.value || "")
              }
              placeholder="Select Group"
            />
            {getAccountError("group") && (
              <p className="mt-1 text-xs text-red-500">
                {getAccountError("group")}
              </p>
            )}
          </div>

          {isCreditorGroup && (
            <>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700 sm:text-sm dark:text-gray-300">
                  Opening Balance
                </label>
                <Input
                  placeholder="Opening Balance"
                  value={accountForm.openingBalance}
                  onChange={(e) =>
                    updateAccountForm("openingBalance", e.target.value)
                  }
                />
                {getAccountError("openingBalance") && (
                  <p className="mt-1 text-xs text-red-500">
                    {getAccountError("openingBalance")}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700 sm:text-sm dark:text-gray-300">
                  Dr / Cr
                </label>
                <Listbox
                  data={drCrOptions}
                  value={
                    drCrOptions.find((x) => x.value === accountForm.drCr) ||
                    null
                  }
                  onChange={(val: any) =>
                    updateAccountForm("drCr", val?.value || "")
                  }
                  placeholder="Select Dr / Cr"
                />
                {getAccountError("drCr") && (
                  <p className="mt-1 text-xs text-red-500">
                    {getAccountError("drCr")}
                  </p>
                )}
              </div>
            </>
          )}

          {/* Mobile */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 sm:text-sm dark:text-gray-300">
              Mobile <span className="text-red-500">*</span>
            </label>
            <Input
              placeholder="Mobile"
              value={accountForm.mobile}
              onChange={(e) => updateAccountForm("mobile", e.target.value)}
              className={`w-full ${accountTouched && !accountForm.mobile.trim() ? "border-red-500" : ""}`}
            />
            {getAccountError("mobile") && (
              <p className="mt-1 text-xs text-red-500">
                {getAccountError("mobile")}
              </p>
            )}
          </div>

          {/* Country */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 sm:text-sm dark:text-gray-300">
              Country <span className="text-red-500">*</span>
            </label>
            <Combobox
              data={countryOptions}
              displayField="label"
              searchFields={["label"]}
              placeholder="Search Country"
              value={
                countryOptions.find(
                  (o) => o.value === accountForm.countryCode,
                ) || null
              }
              onChange={(selected: { value: string; label: string } | null) => {
                updateAccountForm("countryCode", selected?.value || "");
                updateAccountForm("country", selected?.label || "");
                updateAccountForm("stateCode", "");
                updateAccountForm("state", "");
                updateAccountForm("district", "");
                updateAccountForm("city", "");
              }}
            />
            {getAccountError("countryCode") && (
              <p className="mt-1 text-xs text-red-500">
                {getAccountError("countryCode")}
              </p>
            )}
          </div>

          {/* State */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 sm:text-sm dark:text-gray-300">
              State <span className="text-red-500">*</span>
            </label>
            <div
              className={
                !accountForm.countryCode ? "pointer-events-none opacity-60" : ""
              }
            >
              <Combobox
                data={stateOptions}
                displayField="label"
                searchFields={["label"]}
                placeholder="Search State"
                value={
                  stateOptions.find((o) => o.value === accountForm.stateCode) ||
                  null
                }
                onChange={(
                  selected: { value: string; label: string } | null,
                ) => {
                  updateAccountForm("stateCode", selected?.value || "");
                  updateAccountForm("state", selected?.label || "");
                  updateAccountForm("district", "");
                  updateAccountForm("city", "");
                }}
              />
            </div>
            {getAccountError("stateCode") && (
              <p className="mt-1 text-xs text-red-500">
                {getAccountError("stateCode")}
              </p>
            )}
          </div>

          {/* District */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 sm:text-sm dark:text-gray-300">
              District <span className="text-red-500">*</span>
            </label>
            <div
              className={
                !accountForm.stateCode ? "pointer-events-none opacity-60" : ""
              }
            >
              <Combobox
                data={districtOptions}
                displayField="label"
                searchFields={["label"]}
                placeholder="Search District"
                value={
                  districtOptions.find(
                    (o) => o.value === accountForm.district,
                  ) || null
                }
                onChange={(selected: { value: string; label: string } | null) =>
                  updateAccountForm("district", selected?.value || "")
                }
              />
            </div>
            {getAccountError("district") && (
              <p className="mt-1 text-xs text-red-500">
                {getAccountError("district")}
              </p>
            )}
          </div>

          {/* City */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 sm:text-sm dark:text-gray-300">
              City <span className="text-red-500">*</span>
            </label>
            <div
              className={
                !accountForm.stateCode ? "pointer-events-none opacity-60" : ""
              }
            >
              <Combobox
                data={cityOptions}
                displayField="label"
                searchFields={["label"]}
                placeholder="Search City"
                value={
                  cityOptions.find((o) => o.value === accountForm.city) || null
                }
                onChange={(selected: { value: string; label: string } | null) =>
                  updateAccountForm("city", selected?.value || "")
                }
              />
            </div>
            {getAccountError("city") && (
              <p className="mt-1 text-xs text-red-500">
                {getAccountError("city")}
              </p>
            )}
          </div>

          {/* Address */}
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-gray-700 sm:text-sm dark:text-gray-300">
              Address <span className="text-red-500">*</span>
            </label>
            <Input
              placeholder="Enter Address"
              value={accountForm.address}
              onChange={(e) => updateAccountForm("address", e.target.value)}
              className={`w-full ${accountTouched && !accountForm.address.trim() ? "border-red-500" : ""}`}
            />
            {getAccountError("address") && (
              <p className="mt-1 text-xs text-red-500">
                {getAccountError("address")}
              </p>
            )}
          </div>

          {/* PAN Card */}
          {/* PAN Card */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 sm:text-sm dark:text-gray-300">
              PAN Card
            </label>
            <Input
              placeholder="PAN Card Number "
              value={accountForm.panCard}
              onChange={(e) => {
                const val = e.target.value.toUpperCase();
                updateAccountForm("panCard", val);
                validateField("panCard", val);
              }}
              error={accountErrors.panCard}
              className="w-full"
            />
          </div>

          {/* Aadhar Card */}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700 sm:text-sm dark:text-gray-300">
              Aadhar Card No
            </label>
            <Input
              placeholder="Aadhar Number "
              value={accountForm.aadharCard}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "").slice(0, 12); // only digits, max 12
                updateAccountForm("aadharCard", val);
                validateField("aadharCard", val);
              }}
              error={accountErrors.aadharCard}
              className="w-full"
            />
          </div>
        </div>
      </SideDrawer>
    </div>
  );
};

export default TractorPurchaseBill;
