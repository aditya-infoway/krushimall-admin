// src/app/pages/implement/implement-website-variant/components/steps/PartsService.tsx
// Import Dependencies
import { yupResolver } from "@hookform/resolvers/yup";
import { useState, useEffect } from "react";
import { Controller, Resolver, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import clsx from "clsx";
import apiHelper from "@/utils/apiHelper";

// Local Imports
import { Button, Input, Checkbox } from "@/components/ui";
import { DatePicker } from "@/components/shared/form/Datepicker";
import { Combobox } from "@/components/shared/form/Combobox";
import { useImplementFormContext } from "../ImplementFormContext";
import {
  ImplementPartsServiceSchema,
  ImplementPartsServiceType,
} from "../schema";
import { toast } from "sonner";

// ----------------------------------------------------------------------
// ⚠️ Apne backend ke hisaab se yahin badlo
// ----------------------------------------------------------------------
const API_BASE = "/equipmentVariant";

// ----------------------------------------------------------------------
// Static Options
// ----------------------------------------------------------------------
const partsConditionOptions = [
  { label: "Excellent", value: "excellent" },
  { label: "Good", value: "good" },
  { label: "Average", value: "average" },
  { label: "Needs Repair", value: "needs_repair" },
  { label: "Not Available", value: "not_available" },
];

const majorRepairOptions = [
  { label: "Never", value: "never" },
  { label: "Minor", value: "minor" },
  { label: "Major", value: "major" },
];

const yesNoOptions = [
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
];

const accidentDamageOptions = [
  { label: "Never", value: "never" },
  { label: "Minor", value: "minor" },
  { label: "Major", value: "major" },
];

const floodDamageOptions = [
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
];

const attachmentOptions = [
  { name: "rotavator", label: "Rotavator" },
  { name: "cultivator", label: "Cultivator" },
  { name: "trailer", label: "Trailer" },
  { name: "trolley", label: "Trolley" },
  { name: "mbPlough", label: "MB Plough" },
  { name: "seedDrill", label: "Seed Drill" },
  { name: "sprayer", label: "Sprayer" },
  { name: "dozer", label: "Dozer" },
  { name: "loader", label: "Loader" },
  { name: "other", label: "Other Attachment" },
] as const;

// ----------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------
const formatLocalDate = (date: Date | null): string => {
  if (!date) return "";
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const parseLocalDate = (dateStr?: string): Date | undefined =>
  dateStr ? new Date(dateStr + "T00:00:00") : undefined;

// ----------------------------------------------------------------------
interface PartsServiceProps {
  setCurrentStep?: React.Dispatch<React.SetStateAction<number>>;
  step?: number;
  onComplete?: (step: number) => void;
  productData?: any;
  onProductSaved?: (data: any) => void;
  isEdit?: boolean;
  isEditMode?: boolean;
  websiteVariantId?: string | null;
  implementVariantId?: string | null;
  editData?: any;
}
const toISODate = (v?: string | null) => {
  if (!v) return null;
  const d = new Date(v.length === 10 ? `${v}T00:00:00` : v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};
export function PartsService({
  setCurrentStep,
  step,
  onComplete,
  productData,
  onProductSaved,
  isEdit,
  isEditMode,
  websiteVariantId,
  implementVariantId,
  editData,
}: PartsServiceProps) {
  const navigate = useNavigate();
  const implementFormCtx = useImplementFormContext();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ImplementPartsServiceType>({
    resolver: yupResolver(
      ImplementPartsServiceSchema,
    ) as unknown as Resolver<ImplementPartsServiceType>,
    defaultValues: implementFormCtx.state.formData.PartsService || {
      partsCondition: {},
      attachments: {},
      partsReplaced: {},
      accidentDamage: "never",
      floodDamage: "no",
    },
  });

  const watchOtherAttachment = watch("attachments.other");

  // ─── Edit mode: DB/context data se form fill ──────────────────────────
  useEffect(() => {
    const source =
      editData ||
      productData ||
      implementFormCtx?.state?.formData?.PartsService;
    if (!source) return;

    reset({
      partsCondition: {
        blades: source.partsCondition?.blades || "",
        belts: source.partsCondition?.belts || "",
        bearings: source.partsCondition?.bearings || "",
        chains: source.partsCondition?.chains || "",
        gears: source.partsCondition?.gears || "",
        rollers: source.partsCondition?.rollers || "",
        nozzles: source.partsCondition?.nozzles || "",
      },
      attachments: {
        rotavator: source.attachments?.rotavator || false,
        cultivator: source.attachments?.cultivator || false,
        trailer: source.attachments?.trailer || false,
        trolley: source.attachments?.trolley || false,
        mbPlough: source.attachments?.mbPlough || false,
        seedDrill: source.attachments?.seedDrill || false,
        sprayer: source.attachments?.sprayer || false,
        dozer: source.attachments?.dozer || false,
        loader: source.attachments?.loader || false,
        other: source.attachments?.other || false,
      },
      otherAttachmentName: source.otherAttachmentName || "",
  lastServiceDate: source.lastServiceDate
  ? String(source.lastServiceDate).slice(0, 10)
  : "",
      majorRepair: source.majorRepair || null,
      partsReplaced: {
        gearboxRepaired: source.partsReplaced?.gearboxRepaired || null,
        beltChainChanged: source.partsReplaced?.beltChainChanged || null,
        bearingChanged: source.partsReplaced?.bearingChanged || null,
      },
      accidentDamage: source.accidentDamage || "never",
      floodDamage: source.floodDamage || "no",
    });
  }, [
    editData,
    productData,
    reset,
    implementFormCtx?.state?.formData?.PartsService,
  ]);

  // ─── Submit ────────────────────────────────────────────────────────────
  const onSubmit = async (data: ImplementPartsServiceType) => {
    try {
      setLoading(true);

      const variantId =
        implementVariantId ||
        websiteVariantId ||
        (isEdit || isEditMode ? productData?.id || editData?.id : null) ||
        localStorage.getItem("implementWebsiteVariantId");

      if (!variantId) {
        toast.warning(
          "No implement variant found. Please save basic information first.",
        );
        return;
      }

     const payload = {
  partsCondition: {
    blades: data.partsCondition.blades || null,
    belts: data.partsCondition.belts || null,
    bearings: data.partsCondition.bearings || null,
    chains: data.partsCondition.chains || null,
    gears: data.partsCondition.gears || null,
    rollers: data.partsCondition.rollers || null,
    nozzles: data.partsCondition.nozzles || null,
  },
  attachments: {
    rotavator: data.attachments.rotavator || false,
    cultivator: data.attachments.cultivator || false,
    trailer: data.attachments.trailer || false,
    trolley: data.attachments.trolley || false,
    mbPlough: data.attachments.mbPlough || false,
    seedDrill: data.attachments.seedDrill || false,
    sprayer: data.attachments.sprayer || false,
    dozer: data.attachments.dozer || false,
    loader: data.attachments.loader || false,
    other: data.attachments.other || false,
  },
  otherAttachmentName: data.attachments.other
    ? data.otherAttachmentName
    : null,

  // ✅ ISO-8601 DateTime for Prisma
lastServiceDate: toISODate(data.lastServiceDate),

  majorRepair: data.majorRepair || null,
  partsReplaced: {
    gearboxRepaired: data.partsReplaced.gearboxRepaired || null,
    beltChainChanged: data.partsReplaced.beltChainChanged || null,
    bearingChanged: data.partsReplaced.bearingChanged || null,
  },
  accidentDamage: data.accidentDamage || null,
  floodDamage: data.floodDamage || null,
  currentStep: 4,
};

      await apiHelper.put(`${API_BASE}/${variantId}/save-step`, payload);

      implementFormCtx.dispatch({
        type: "SET_FORM_DATA",
        payload: { PartsService: data },
      });

      implementFormCtx.dispatch({
        type: "SET_STEP_STATUS",
        payload: { PartsService: { isDone: true } },
      });

      toast.success("Parts & service details saved successfully!");

   onProductSaved?.({ ...payload, id: variantId });
if (onComplete) onComplete(3);
if (setCurrentStep) setCurrentStep(4)
    } catch (error: any) {
      console.error(error);
      toast.error(
        error.response?.data?.message ||
          "Failed to save parts & service details. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // ----------------------------------------------------------------------
  return (
    <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
      <div className="mt-6 space-y-8">
        {/* ─── Parts Condition ─────────────────────────────────────── */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">Parts Condition</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(
              [
                ["blades", "Blades / Tines"],
                ["belts", "Belts"],
                ["bearings", "Bearings"],
                ["chains", "Chains"],
                ["gears", "Gears"],
                ["rollers", "Rollers"],
                ["nozzles", "Nozzles (if applicable)"],
              ] as const
            ).map(([name, label]) => (
              <div key={name}>
                <Controller
                  name={`partsCondition.${name}` as any}
                  control={control}
                  render={({ field }) => (
                    <Combobox
                      data={partsConditionOptions}
                      value={
                        partsConditionOptions.find(
                          (o) => o.value === field.value,
                        ) || null
                      }
                      onChange={(o: any) => field.onChange(o?.value)}
                      displayField="label"
                      searchFields={["label"]}
                      placeholder="Select Condition"
                      label={label}
                      error={
                        (errors?.partsCondition as any)?.[name]?.message
                      }
                    />
                  )}
                />
              </div>
            ))}
          </div>
        </div>

        {/* ─── Attachments Included (Tailux Custom Checkbox theme) ─── */}
        <div className="border-y border-gray-500 py-8">
          <h3 className="mb-4 text-lg font-semibold">Attachments Included</h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {attachmentOptions.map((a) => (
              <Controller
                key={a.name}
                name={`attachments.${a.name}` as any}
                control={control}
                render={({ field }) => {
                  const checked = !!field.value;
                  return (
                    <label
                      className={clsx(
                        "relative flex min-w-0 cursor-pointer items-center justify-between gap-2 rounded-lg border p-3 transition-all",
                        checked
                          ? "border-primary-500 ring-primary-500/30 ring-1"
                          : "dark:border-dark-600 border-gray-200",
                      )}
                    >
                      <span className="truncate text-sm">{a.label}</span>
                      <Checkbox
                        className={clsx(
                          "size-4 rounded-full",
                          !checked && "opacity-0",
                        )}
                        checked={checked}
                        onChange={(e: any) =>
                          field.onChange(e.currentTarget.checked)
                        }
                      />
                    </label>
                  );
                }}
              />
            ))}
          </div>

          {watchOtherAttachment && (
            <div className="mt-4">
              <Input
                {...register("otherAttachmentName")}
                label="Please specify other attachment"
                placeholder="Enter attachment name"
                error={errors?.otherAttachmentName?.message}
              />
            </div>
          )}
        </div>

        {/* ─── Service History ─────────────────────────────────────── */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">Service History</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              name="lastServiceDate"
              control={control}
              render={({ field }) => (
                <DatePicker
                  value={
                    field.value ? parseLocalDate(field.value) : undefined
                  }
                  onChange={(selectedDates: Date[]) =>
                    field.onChange(formatLocalDate(selectedDates[0] || null))
                  }
                  label="Last Service Date"
                  error={errors?.lastServiceDate?.message}
                  options={{ disableMobile: true }}
                  placeholder="Select date..."
                />
              )}
            />
            <Controller
              name="majorRepair"
              control={control}
              render={({ field }) => (
                <Combobox
                  data={majorRepairOptions}
                  value={
                    majorRepairOptions.find(
                      (o) => o.value === field.value,
                    ) || null
                  }
                  onChange={(o: any) => field.onChange(o?.value)}
                  displayField="label"
                  searchFields={["label"]}
                  placeholder="Select Repair Type"
                  label="Major Repair"
                  error={errors?.majorRepair?.message}
                />
              )}
            />
          </div>
        </div>

        {/* ─── Parts Replaced ──────────────────────────────────────── */}
        <div className="border-y border-gray-500 py-8">
          <h3 className="mb-4 text-lg font-semibold">Parts Replaced</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(
              [
                ["gearboxRepaired", "Gearbox Repaired"],
                ["beltChainChanged", "Belt / Chain Changed"],
                ["bearingChanged", "Bearing Changed"],
              ] as const
            ).map(([name, label]) => (
              <div key={name}>
                <Controller
                  name={`partsReplaced.${name}` as any}
                  control={control}
                  render={({ field }) => (
                    <Combobox
                      data={yesNoOptions}
                      value={
                        yesNoOptions.find((o) => o.value === field.value) ||
                        null
                      }
                      onChange={(o: any) => field.onChange(o?.value)}
                      displayField="label"
                      searchFields={["label"]}
                      placeholder="Select"
                      label={label}
                      error={(errors?.partsReplaced as any)?.[name]?.message}
                    />
                  )}
                />
              </div>
            ))}
          </div>
        </div>

        {/* ─── Damage History ──────────────────────────────────────── */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">Damage History</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Controller
                name="accidentDamage"
                control={control}
                render={({ field }) => (
                  <Combobox
                    data={accidentDamageOptions}
                    value={
                      accidentDamageOptions.find(
                        (o) => o.value === field.value,
                      ) || null
                    }
                    onChange={(o: any) => field.onChange(o?.value)}
                    displayField="label"
                    searchFields={["label"]}
                    placeholder="Select Accident History"
                    label="Accident Damage"
                    error={errors?.accidentDamage?.message}
                  />
                )}
              />
            </div>
            <div>
              <Controller
                name="floodDamage"
                control={control}
                render={({ field }) => (
                  <Combobox
                    data={floodDamageOptions}
                    value={
                      floodDamageOptions.find(
                        (o) => o.value === field.value,
                      ) || null
                    }
                    onChange={(o: any) => field.onChange(o?.value)}
                    displayField="label"
                    searchFields={["label"]}
                    placeholder="Select Flood History"
                    label="Flood Damage"
                    error={errors?.floodDamage?.message}
                  />
                )}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-end space-x-3">
        <Button
          type="button"
          className="min-w-28"
          onClick={() => setCurrentStep?.((step ?? 4) - 1)}
        >
          Previous
        </Button>
        <Button type="button" className="min-w-28" onClick={() => navigate(-1)}>
          Cancel
        </Button>
        <Button
          type="submit"
          className="min-w-28"
          color="primary"
          disabled={loading}
        >
          {loading
            ? "Saving..."
            : isEdit || isEditMode
            ? "Update & Next"
            : "Save & Next"}
        </Button>
      </div>
    </form>
  );
}

export default PartsService;