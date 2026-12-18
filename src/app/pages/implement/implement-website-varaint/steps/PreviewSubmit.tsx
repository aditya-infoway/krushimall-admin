// src/app/pages/implement/implement-website-varaint/components/steps/PreviewSubmit.tsx
// Import Dependencies
import { useState, useEffect } from "react";
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import {
  Gauge,
  Tractor,
  Fuel,
  CalendarDays,
  FileText,
  ChevronLeft,
  Save,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router";
// Local Imports
import apiHelper from "@/utils/apiHelper";
import { Button } from "@/components/ui";

// ----------------------------------------------------------------------
// ⚠️ Apne backend ke hisaab se yahin badlo
// ----------------------------------------------------------------------
const API = {
  base: "/equipmentVariant", // GET /:id, PUT /:id/submit
};

// Step index (index.tsx ke steps array ke hisaab se)
const MEDIA_STEP_INDEX = 5;

// ----------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------
// Data flat ho ya nested (mechanical.x / partsCondition.x etc.) - dono chalega
const g = (data: any, group: string, key: string) =>
  data?.[key] ?? data?.[group]?.[key];
// Parse if backend sends JSON string
// DB Json column hai → Prisma object deta hai. Par agar kabhi string aaye to parse.
const parse = (v: any) => {
  if (typeof v === "string") {
    try {
      return JSON.parse(v);
    } catch {
      return v;
    }
  }
  return v;
};

const gn = (data: any, group: string, key: string) => {
  const grp = parse(data?.[group]);
  return grp?.[key] ?? data?.[key];
};
const show = (v: any): string | number =>
  v === null || v === undefined || v === "" ? "-" : v;

const withUnit = (v: any, unit: string) =>
  v === null || v === undefined || v === "" ? "-" : `${v} ${unit}`;

const yesNo = (v: any) => (v ? "Yes" : "No");

const money = (v: any) =>
  v === null || v === undefined || v === ""
    ? "-"
    : `₹ ${Number(v).toLocaleString("en-IN")}`;

const fmtDate = (v: any) => (v ? new Date(v).toLocaleDateString("en-IN") : "-");

const listText = (v: any) =>
  Array.isArray(v) && v.length > 0 ? v.join(", ") : "-";

// ----------------------------------------------------------------------
interface PreviewSubmitProps {
  setCurrentStep: React.Dispatch<React.SetStateAction<number>>;
  setFinished: React.Dispatch<React.SetStateAction<boolean>>;
  implementVariantId?: number | string | null;
  isEditMode?: boolean;
}

export function PreviewSubmit({
  setCurrentStep,
  setFinished,
  implementVariantId,
  isEditMode,
}: PreviewSubmitProps) {
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showGallery, setShowGallery] = useState(false);
  const [data, setData] = useState<any>(null);
  const navigate = useNavigate();
  // ─── Load data ──────────────────────────────────────────────────────
  useEffect(() => {
    const loadData = async () => {
      try {
        if (!implementVariantId) return;

        const res = await apiHelper.get(`${API.base}/${implementVariantId}`);
        const variant = res.data?.data ?? res.data;

        setData(variant);

        setSelectedIndex(0);

        if (isEditMode && variant?.agreed) setAgreed(true);
      } catch (error) {
        console.error(error);
      }
    };

    loadData();
  }, [implementVariantId, isEditMode]);

  // ─── Images ─────────────────────────────────────────────────────────
  const images = [
    data?.frontView,
    data?.leftView,
    data?.rightView,
    data?.rearView,
    data?.mainImplement,
    data?.workingMechanism,
    // data?.controlPanel,
    data?.serialNumberImage,
    data?.attachmentsImage,
    data?.tyresWheels,
    data?.additionalImage1,
    data?.additionalImage2,
    data?.additionalImage3,
    data?.additionalImage4,
    data?.additionalImage5,
  ].filter(Boolean);

  const selectedImage = images[selectedIndex];

  // ─── Videos (file + YouTube link) ───────────────────────────────────
  const videoFiles = [
    data?.walkaroundVideo,
    data?.workingVideo,
    data?.machineStartVideo,
    data?.ptoWorkingVideo,
    data?.hydraulicWorkingVideo,
  ].filter(Boolean);

  const videoLinks = [
    { label: "Walkaround", url: data?.walkaroundVideoLink },
    { label: "Working", url: data?.workingVideoLink },
    { label: "Machine Start", url: data?.machineStartVideoLink },
    { label: "PTO Working", url: data?.ptoWorkingVideoLink },
    { label: "Hydraulic Working", url: data?.hydraulicWorkingVideoLink },
  ].filter((v) => v.url);

  // ─── Documents ──────────────────────────────────────────────────────
  const documents = [
    { label: "Brochure", file: data?.brochure },
    { label: "Purchase Invoice", file: data?.purchaseInvoice },
    { label: "Ownership Proof", file: data?.ownershipProof },
    { label: "Warranty Document", file: data?.warrantyDocument },
    { label: "Insurance", file: data?.insurance },
    { label: "Service Records", file: data?.serviceRecords },
    { label: "Other Documents", file: data?.otherDocuments },
  ].filter((d) => d.file);

  // ─── Colors ─────────────────────────────────────────────────────────
  const selectedColors = [
    data?.redColor && "Red",
    data?.blueColor && "Blue",
    data?.greenColor && "Green",
    data?.orangeColor && "Orange",
    data?.blackColor && "Black",
    data?.whiteColor && "White",
    data?.customColor && (data?.customColorName || "Custom"),
  ].filter(Boolean) as string[];

  // ─── Attachments ────────────────────────────────────────────────────
  const attachmentList = [
    { key: "rotavator", label: "Rotavator" },
    { key: "cultivator", label: "Cultivator" },
    { key: "trailer", label: "Trailer" },
    { key: "trolley", label: "Trolley" },
    { key: "mbPlough", label: "MB Plough" },
    { key: "seedDrill", label: "Seed Drill" },
    { key: "sprayer", label: "Sprayer" },
    { key: "dozer", label: "Dozer" },
    { key: "loader", label: "Loader" },
  ];

  // ─── Submit ─────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    try {
      setLoading(true);

      if (!implementVariantId) {
        toast.warning("Implement Variant ID not found");
        return;
      }

      await apiHelper.put(`${API.base}/${implementVariantId}/submit`, {
        agreed,
      });

      toast.success("Implement submitted successfully!");
      navigate("/implement/implement-website-varaint");
    } catch (error: any) {
      console.error("Submit Error:", error);
      toast.error(
        error.response?.data?.message || "Failed to submit. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = () => {
    toast.success("Draft saved successfully!");
  };

  // ----------------------------------------------------------------------
  return (
    <div className="mt-6">
      {/* ─── Implement Overview ───────────────────────────────────── */}
      <div className="mb-8 rounded-xl border border-gray-200 p-6 shadow-sm">
        <h3 className="mb-6 text-lg font-semibold text-gray-800">
          Implement Overview
        </h3>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left - Images */}
          <div className="lg:col-span-4">
            <div
              className="relative overflow-hidden rounded-lg bg-gray-100"
              style={{ minHeight: "250px" }}
            >
              {selectedImage ? (
                <img
                  src={apiHelper.getImageUrl(selectedImage)}
                  alt="Implement"
                  className="h-65 w-full object-cover"
                />
              ) : (
                <div className="flex h-65 w-full items-center justify-center">
                  <Tractor className="h-20 w-20 text-gray-400" />
                </div>
              )}
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.slice(0, 5).map((img, index) => (
                <img
                  key={index}
                  src={apiHelper.getImageUrl(img)}
                  alt={`thumb-${index}`}
                  onClick={() => setSelectedIndex(index)}
                  className={`h-14 w-14 cursor-pointer rounded object-cover transition-all ${
                    selectedIndex === index
                      ? "border-2 border-blue-500 ring-2 ring-blue-200"
                      : "border border-gray-300 hover:border-blue-300"
                  }`}
                />
              ))}

              {images.length > 5 && (
                <button
                  type="button"
                  onClick={() => setShowGallery(true)}
                  className="flex h-14 w-14 items-center justify-center rounded border border-gray-300 text-sm font-medium"
                >
                  +{images.length - 5}
                </button>
              )}
            </div>
          </div>

          {/* Center - Details */}
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold text-gray-800">
                {data?.displayName || "Implement"}
              </h2>
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                {data?.isUpcoming ? "Upcoming" : "New Implement"}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-5 text-sm">
              <div className="flex items-center gap-1.5">
                <Gauge className="h-4 w-4 text-gray-500" />
                <span className="text-gray-700">
                  {data?.requiredTractorHp || "-"} HP
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Tractor className="h-4 w-4 text-gray-500" />
                <span className="text-gray-700">
                  {data?.implementType || "-"}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Fuel className="h-4 w-4 text-gray-500" />
                <span className="text-gray-700">
                  {data?.powerSource || "-"}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 text-gray-500" />
                <span className="text-gray-700">
                  {data?.manufacturingYear
                    ? String(data.manufacturingYear).slice(0, 4)
                    : "-"}
                </span>
              </div>
            </div>

            <div className="mt-6 border-t border-gray-100 pt-4">
              <p className="text-xs font-medium tracking-wider text-gray-400 uppercase">
                Expected Price
              </p>
              <div className="mt-1 flex items-center gap-3">
                <h3 className="text-primary-600 text-3xl font-bold">
                  {money(data?.expectedPrice)}
                </h3>
                {data?.negotiable === "yes" && (
                  <span className="rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-600">
                    Negotiable
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right - Highlights */}
          <div className="lg:col-span-3">
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <h4 className="mb-3 text-sm font-semibold text-gray-700">
                Key Highlights
              </h4>
              <ul className="space-y-2 text-sm text-gray-600">
                {[
                  data?.highlight1,
                  data?.highlight2,
                  data?.highlight3,
                  data?.highlight4,
                  data?.highlight5,
                ]
                  .filter(Boolean)
                  .map((highlight, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <span className="text-green-500">✓</span>
                      {highlight}
                    </li>
                  ))}
                {!data?.highlight1 && (
                  <li className="py-2 text-center text-gray-400">
                    No highlights added
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Information Sections ─────────────────────────────────── */}
      <div className="space-y-6">
        {/* Basic Information */}
        <PreviewSection title="Basic Information">
          <PreviewRow label="Category" value={show(data?.categoryName)} />
          <PreviewRow label="Brand" value={show(data?.brandName)} />
          <PreviewRow label="Model" value={show(data?.modelName)} />
          <PreviewRow label="Variant" value={show(data?.variantName)} />
          <PreviewRow label="Colors" value={show(data?.color)} />
          <PreviewRow
            label="Variant Code"
            value={show(data?.variantCode ?? data?.variant?.variantCode)}
          />
          <PreviewRow
            label="Implement Type"
            value={show(data?.implementType)}
          />
          <PreviewRow label="Display Name" value={show(data?.displayName)} />
          <PreviewRow label="Product Code" value={show(data?.productCode)} />
          {/* <PreviewRow label="SKU Code" value={show(data?.skuCode)} /> */}
          {/* <PreviewRow label="Launch Year" value={fmtDate(data?.launchYear)} /> */}
          <PreviewRow label="Country" value={show(data?.country)} />
          {/* <PreviewRow
            label="Implement Status"
            value={show(data?.implementStatus)}
          /> */}
          <PreviewRow label="Power Source" value={show(data?.powerSource)} />
          <PreviewRow
            label="Implement Condition"
            value={show(data?.equipmentCondition)}
          />
          <PreviewRow label="Serial Number" value={show(data?.serialNumber)} />
          <PreviewRow
            label="Manufacturing Year"
            value={fmtDate(data?.manufacturingYear)}
          />
          <PreviewRow
            label="Purchase Year"
            value={fmtDate(data?.purchaseYear)}
          />
          {/* <PreviewRow label="Stock Status" value={show(data?.stockStatus)} /> */}
        </PreviewSection>

        {/* Short description */}
        {data?.shortDescription && (
          <PreviewSection title="Short Description">
            <div className="sm:col-span-2 lg:col-span-3">
              <p className="text-sm text-gray-700">{data.shortDescription}</p>
            </div>
          </PreviewSection>
        )}

        {/* Dealer Availability & Details */}
        {/* <PreviewSection title="Dealer Availability & Details">
          <PreviewRow
            label="Available States"
            value={listText(data?.availableStates)}
          />
          <PreviewRow
            label="Available Districts"
            value={listText(data?.availableDistricts)}
          />
          <PreviewRow label="Dealer Name" value={show(data?.dealerName)} />
          <PreviewRow label="Mobile" value={show(data?.dealerMobile)} />
          <PreviewRow label="Email" value={show(data?.dealerEmail)} />
          <PreviewRow label="GST No." value={show(data?.dealerGstNo)} />
          <PreviewRow label="Address" value={show(data?.dealerAddress)} />
        </PreviewSection> */}

        {/* Seller Details */}
        <PreviewSection title="Seller Details">
          <PreviewRow label="Seller Type" value={show(data?.sellerType)} />
          <PreviewRow label="Owner Type" value={show(data?.ownerType)} />
          <PreviewRow
            label="Ownership Proof"
            value={
              data?.ownershipProofAvailable ? "Available" : "Not Available"
            }
          />
          <PreviewRow label="Usage" value={show(data?.usage)} />
        </PreviewSection>

        {/* Specifications */}
        <PreviewSection title="Specifications">
          <PreviewRow
            label="PTO Requirement"
            value={show(data?.powerRequirement)}
          />
          <PreviewRow
            label="Required Tractor HP"
            value={withUnit(data?.requiredTractorHp, "HP")}
          />
          <PreviewRow
            label="Working Width"
            value={withUnit(data?.workingWidth, "m")}
          />
          <PreviewRow
            label="Working Depth"
            value={withUnit(data?.workingDepth, "cm")}
          />
          <PreviewRow
            label="Working Capacity"
            value={withUnit(data?.workingCapacity, "acres/hr")}
          />
          <PreviewRow
            label="Working Speed"
            value={withUnit(data?.workingSpeed, "km/hr")}
          />
          <PreviewRow label="Weight" value={withUnit(data?.weight, "kg")} />
          <PreviewRow label="Length" value={withUnit(data?.length, "m")} />
          <PreviewRow label="Width" value={withUnit(data?.width, "m")} />
          <PreviewRow label="Height" value={withUnit(data?.height, "m")} />
          <PreviewRow
            label="Production Capacity"
            value={show(data?.productionCapacity)}
          />
          <PreviewRow
            label="Fuel Consumption"
            value={withUnit(data?.fuelConsumption, "ltr/hr")}
          />
          <PreviewRow label="RPM" value={show(data?.rpm)} />
          <PreviewRow
            label="Blades / Tines / Rotors"
            value={show(data?.numberOfBladesTinesRotors)}
          />
          <PreviewRow label="Number of Rows" value={show(data?.numberOfRows)} />
          <PreviewRow
            label="Tank Capacity"
            value={withUnit(data?.tankCapacity, "ltr")}
          />

          {/* Dynamic fields - sirf jo bhare hain */}
          {data?.threshingCapacity && (
            <PreviewRow
              label="Threshing Capacity"
              value={data.threshingCapacity}
            />
          )}
          {data?.cropType && (
            <PreviewRow label="Crop Type" value={data.cropType} />
          )}
          {data?.drumSize && (
            <PreviewRow label="Drum Size" value={data.drumSize} />
          )}
          {data?.fanType && (
            <PreviewRow label="Fan Type" value={data.fanType} />
          )}
          {data?.cleaningSystem && (
            <PreviewRow label="Cleaning System" value={data.cleaningSystem} />
          )}
          {data?.rotorRpm && (
            <PreviewRow label="Rotor RPM" value={data.rotorRpm} />
          )}
          {data?.sprayWidth && (
            <PreviewRow label="Spray Width" value={data.sprayWidth} />
          )}
          {data?.pumpType && (
            <PreviewRow label="Pump Type" value={data.pumpType} />
          )}
          {data?.nozzleCount && (
            <PreviewRow label="Nozzle Count" value={data.nozzleCount} />
          )}
          {data?.pressure && (
            <PreviewRow label="Pressure" value={data.pressure} />
          )}
        </PreviewSection>

        {/* Condition */}
        {/* Condition */}
        <PreviewSection title="Condition">
          <PreviewRow
            label="Overall Condition"
            value={show(data?.overallCondition)}
          />
          <PreviewRow
            label="Main Machine Condition"
            value={show(gn(data, "mechanical", "mainMachineCondition"))}
          />
          <PreviewRow
            label="Drive System"
            value={show(gn(data, "mechanical", "driveSystem"))}
          />
          <PreviewRow
            label="Belt / Chain Condition"
            value={show(gn(data, "mechanical", "beltChainCondition"))}
          />
          <PreviewRow
            label="Bearing Condition"
            value={show(gn(data, "mechanical", "bearingCondition"))}
          />
          <PreviewRow
            label="Gearbox Condition"
            value={show(gn(data, "mechanical", "gearboxCondition"))}
          />
          <PreviewRow label="Oil Leakage" value={show(data?.oilLeakage)} />
          <PreviewRow
            label="Working Condition"
            value={show(data?.workingCondition)}
          />
          <PreviewRow
            label="Wiring"
            value={show(gn(data, "electrical", "wiring"))}
          />
          <PreviewRow
            label="Motor / Starter"
            value={show(gn(data, "electrical", "motorStarter"))}
          />
          <PreviewRow
            label="Battery"
            value={show(gn(data, "electrical", "battery"))}
          />
          <PreviewRow
            label="Lights"
            value={show(gn(data, "electrical", "lights"))}
          />
          <PreviewRow
            label="Control Panel"
            value={show(parse(data?.electrical)?.controlPanel)}
          />
        </PreviewSection>

        {/* Parts & Service */}
        <PreviewSection title="Parts & Service">
          <PreviewRow
            label="Blades / Tines"
            value={show(g(data, "partsCondition", "blades"))}
          />
          <PreviewRow
            label="Belts"
            value={show(g(data, "partsCondition", "belts"))}
          />
          <PreviewRow
            label="Bearings"
            value={show(g(data, "partsCondition", "bearings"))}
          />
          <PreviewRow
            label="Chains"
            value={show(g(data, "partsCondition", "chains"))}
          />
          <PreviewRow
            label="Gears"
            value={show(g(data, "partsCondition", "gears"))}
          />
          <PreviewRow
            label="Rollers"
            value={show(g(data, "partsCondition", "rollers"))}
          />
          <PreviewRow
            label="Nozzles"
            value={show(g(data, "partsCondition", "nozzles"))}
          />

          {attachmentList.map((a) => (
            <PreviewRow
              key={a.key}
              label={a.label}
              value={yesNo(g(data, "attachments", a.key))}
            />
          ))}
          {(data?.otherAttachmentName ||
            data?.attachments?.otherAttachmentName) && (
            <PreviewRow
              label="Other Attachment"
              value={
                data?.otherAttachmentName ??
                data?.attachments?.otherAttachmentName
              }
            />
          )}

          <PreviewRow
            label="Last Service Date"
            value={fmtDate(data?.lastServiceDate)}
          />
          <PreviewRow label="Major Repair" value={show(data?.majorRepair)} />
          <PreviewRow
            label="Gearbox Repaired"
            value={show(g(data, "partsReplaced", "gearboxRepaired"))}
          />
          <PreviewRow
            label="Belt / Chain Changed"
            value={show(g(data, "partsReplaced", "beltChainChanged"))}
          />
          <PreviewRow
            label="Bearing Changed"
            value={show(g(data, "partsReplaced", "bearingChanged"))}
          />
          <PreviewRow
            label="Accident Damage"
            value={show(data?.accidentDamage)}
          />
          <PreviewRow label="Flood Damage" value={show(data?.floodDamage)} />
        </PreviewSection>

        {/* Price */}
        <PreviewSection title="Price">
          <PreviewRow
            label="Expected Price"
            value={money(data?.expectedPrice)}
          />
          <PreviewRow label="Negotiable" value={show(data?.negotiable)} />
          <PreviewRow
            label="Exchange Available"
            value={show(data?.exchangeAvailable)}
          />
          <PreviewRow
            label="Finance Available"
            value={show(data?.financeAvailable)}
          />
        </PreviewSection>

        {/* Location */}
        <PreviewSection title="Location">
          <PreviewRow label="Country" value={show(data?.country)} />
          <PreviewRow label="State" value={show(data?.state)} />
          <PreviewRow label="District" value={show(data?.district)} />
          <PreviewRow label="Taluka" value={show(data?.taluka)} />
          <PreviewRow label="Village" value={show(data?.village)} />
          <PreviewRow label="Pincode" value={show(data?.pincode)} />
          <PreviewRow label="Landmark" value={show(data?.landmark)} />
        </PreviewSection>

        {/* SEO */}
        {/* <PreviewSection title="SEO Details">
          <PreviewRow label="SEO Title" value={show(data?.seoTitle)} />
          <PreviewRow label="SEO URL" value={show(data?.seoUrl)} />
          <PreviewRow
            label="Meta Description"
            value={show(data?.metaDescription)}
          />
          <PreviewRow label="Keywords" value={show(data?.keywords)} />
        </PreviewSection> */}

        {/* Media & Documents */}
        <div className="rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">
              Media &amp; Documents
            </h3>

            <button
              type="button"
              className="text-primary-600 text-sm font-medium"
              onClick={() => setCurrentStep(MEDIA_STEP_INDEX)}
            >
              Edit
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {/* Images */}
            <div>
              <h4 className="mb-2 text-sm font-medium text-gray-700">
                Images ({images.length})
              </h4>

              <div className="flex flex-wrap gap-2">
                {images.slice(0, 5).map((img, index) => (
                  <img
                    key={index}
                    src={apiHelper.getImageUrl(img)}
                    alt={`img-${index}`}
                    className="h-16 w-16 rounded border object-cover"
                  />
                ))}

                {images.length > 5 && (
                  <button
                    type="button"
                    onClick={() => setShowGallery(true)}
                    className="flex h-16 w-14 items-center justify-center rounded border border-gray-300 text-sm font-medium"
                  >
                    +{images.length - 5}
                  </button>
                )}
                {images.length === 0 && (
                  <p className="text-sm text-gray-400">No images uploaded</p>
                )}
              </div>
            </div>

            {/* Videos */}
            <div>
              <h4 className="mb-2 text-sm font-medium text-gray-700">
                Videos ({videoFiles.length + videoLinks.length})
              </h4>

              <div className="space-y-2">
                {videoFiles.map((video, index) => (
                  <video
                    key={index}
                    src={apiHelper.getImageUrl(video)}
                    className="h-24 w-40 rounded border object-cover"
                    controls
                  />
                ))}
                {videoLinks.map((v, index) => (
                  <a
                    key={index}
                    href={v.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary-600 block text-sm hover:underline"
                  >
                    {v.label} (link)
                  </a>
                ))}
                {videoFiles.length + videoLinks.length === 0 && (
                  <p className="text-sm text-gray-400">No videos added</p>
                )}
              </div>
            </div>

            {/* Documents */}
            <div>
              <h4 className="mb-2 text-sm font-medium text-gray-700">
                Documents ({documents.length})
              </h4>

              <div className="flex flex-wrap gap-2">
                {documents.map((doc, index) => (
                  <a
                    key={index}
                    href={apiHelper.getImageUrl(doc.file)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 rounded border px-3 py-2 text-sm"
                  >
                    <FileText className="h-4 w-4" />
                    {doc.label}
                  </a>
                ))}
                {documents.length === 0 && (
                  <p className="text-sm text-gray-400">No documents uploaded</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Confirmation ─────────────────────────────────────────── */}
      <div className="mt-8 rounded-xl border border-gray-200 p-5">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="text-primary-600 focus:ring-primary-500 mt-0.5 h-4 w-4 rounded border-gray-300"
          />
          <span className="text-sm text-gray-700">
            I confirm that all the information provided is correct to the best
            of my knowledge. I agree to the{" "}
            <a href="#" className="text-primary-600 hover:underline">
              Terms &amp; Conditions
            </a>{" "}
            and{" "}
            <a href="#" className="text-primary-600 hover:underline">
              Listing Policy
            </a>{" "}
            of KrushiMall.
          </span>
        </label>
      </div>

      {/* Image Gallery Modal */}
      {showGallery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="dark:bg-dark-700 max-h-[80vh] w-full max-w-4xl overflow-auto rounded-lg bg-white p-4">
            <div className="mb-4 flex justify-between">
              <h3 className="text-lg font-semibold">All Images</h3>
              <button
                type="button"
                onClick={() => setShowGallery(false)}
                className="cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
              {images.map((img, index) => (
                <img
                  key={index}
                  src={apiHelper.getImageUrl(img)}
                  alt={`image-${index}`}
                  className="h-32 w-full cursor-pointer rounded border object-cover"
                  onClick={() => {
                    setSelectedIndex(index);
                    setShowGallery(false);
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Info Note */}
      <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-4 text-center text-sm text-blue-700">
        <CheckCircleIcon className="mr-2 inline h-5 w-5" />
        Once submitted, the implement website variant will be saved and shown in
        the website variant list.
      </div>

      {/* Action Buttons */}
      <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row">
        <Button
          type="button"
          variant="outlined"
          className="flex min-w-28 items-center gap-2"
          onClick={() => setCurrentStep(MEDIA_STEP_INDEX)}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            variant="outlined"
            className="flex min-w-28 items-center gap-2"
            onClick={handleSaveDraft}
          >
            <Save className="h-4 w-4" />
            Save as Draft
          </Button>
          <Button
            type="button"
            className="flex min-w-28 items-center gap-2"
            color="primary"
            disabled={!agreed || loading}
            onClick={handleSubmit}
          >
            <Send className="h-4 w-4" />
            {loading ? "Submitting..." : isEditMode ? "Update" : "Submit"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------
// Helper Components
// ----------------------------------------------------------------------
function PreviewSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
      <h3 className="border-b border-gray-100 px-5 py-3 text-sm font-semibold tracking-wider text-gray-700 uppercase">
        {title}
      </h3>
      <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
        {children}
      </div>
    </div>
  );
}

function PreviewRow({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="space-y-0.5">
      <p className="text-xs font-medium tracking-wider text-gray-400 uppercase">
        {label}
      </p>
      <p className="text-sm font-medium text-gray-800">{value}</p>
    </div>
  );
}
