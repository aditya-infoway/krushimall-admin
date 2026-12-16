// Import Dependencies
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm, Resolver } from "react-hook-form";
import { useEffect } from "react";
import { toast } from "sonner";
import { CheckCircle } from "lucide-react";

// Local Imports
import { Button } from "@/components/ui";
import { Combobox } from "@/components/shared/form/Combobox";
import apiHelper from "@/utils/apiHelper";
import { useImplementFormContext } from "../ImplementFormContext";
import { ImplementConditionSchema, ImplementConditionType } from "../schema";

// ----------------------------------------------------------------------
// ⚠️ Apne backend ke hisaab se yahin badlo
// ----------------------------------------------------------------------
const API_BASE = "/equipmentVariant"; // PUT `${API_BASE}/:id/save-step`

// ----------------------------------------------------------------------
// Static Options
// ----------------------------------------------------------------------
const overallConditionOptions = [
  { label: "Excellent", value: "excellent", description: "Like new condition" },
  { label: "Very Good", value: "very_good", description: "Well maintained" },
  { label: "Good", value: "good", description: "Normal condition" },
  { label: "Average", value: "average", description: "Average condition" },
  {
    label: "Needs Repair",
    value: "needs_repair",
    description: "Requires attention",
  },
];

const mechanicalConditionOptions = [
  { label: "Excellent", value: "excellent" },
  { label: "Good", value: "good" },
  { label: "Average", value: "average" },
  { label: "Needs Repair", value: "needs_repair" },
];

const oilLeakageOptions = [
  { label: "Yes", value: "yes", description: "Oil leakage present" },
  { label: "No", value: "no", description: "No oil leakage" },
];

const workingConditionOptions = [
  {
    label: "Fully Working",
    value: "fully_working",
    description: "All functions working",
  },
  {
    label: "Partially Working",
    value: "partially_working",
    description: "Some functions working",
  },
  {
    label: "Not Working",
    value: "not_working",
    description: "Not in working condition",
  },
  {
    label: "Needs Repair",
    value: "needs_repair",
    description: "Requires repair",
  },
];

const electricalOptions = [
  { label: "Excellent", value: "excellent" },
  { label: "Good", value: "good" },
  { label: "Average", value: "average" },
  { label: "Needs Repair", value: "needs_repair" },
  { label: "Not Available", value: "not_available" },
];

// Mechanical aur Electrical dropdowns ek hi loop se render hote hain
const mechanicalFields = [
  { name: "mainMachineCondition", label: "Main Machine Condition" },
  { name: "driveSystem", label: "Drive System" },
  { name: "beltChainCondition", label: "Belt / Chain Condition" },
  { name: "bearingCondition", label: "Bearing Condition" },
  { name: "gearboxCondition", label: "Gearbox Condition" },
] as const;

const electricalFields = [
  { name: "wiring", label: "Wiring" },
  { name: "motorStarter", label: "Motor / Starter" },
  { name: "battery", label: "Battery" },
  { name: "lights", label: "Lights" },
  { name: "controlPanel", label: "Control Panel" },
] as const;

// ----------------------------------------------------------------------
interface ConditionProps {
  setCurrentStep: React.Dispatch<React.SetStateAction<number>>;
  implementVariantId?: string | null;
  editData?: any;
  isEditMode?: boolean;
}

export function Condition({
  setCurrentStep,
  implementVariantId,
  editData,
  isEditMode,
}: ConditionProps) {
  const implementFormCtx = useImplementFormContext();

  const {
    handleSubmit,
    formState: { errors },
    control,
    watch,
    reset,
  } = useForm<ImplementConditionType>({
    resolver: yupResolver(
      ImplementConditionSchema,
    ) as unknown as Resolver<ImplementConditionType>,
    defaultValues: implementFormCtx.state.formData.Condition,
  });

  // ─── Edit mode: DB data se form fill ──────────────────────────────────
// ─── Edit mode: DB data se form fill ──────────────────────────────────
useEffect(() => {
  if (!editData) return;

  reset({
    overallCondition: editData.overallCondition ?? "",
    oilLeakage: editData.oilLeakage ?? "",
    workingCondition: editData.workingCondition ?? "",
    mechanical: {
      mainMachineCondition: editData.mechanical?.mainMachineCondition ?? "",
      driveSystem: editData.mechanical?.driveSystem ?? "",
      beltChainCondition: editData.mechanical?.beltChainCondition ?? "",
      bearingCondition: editData.mechanical?.bearingCondition ?? "",
      gearboxCondition: editData.mechanical?.gearboxCondition ?? "",
    },
    electrical: {
      wiring: editData.electrical?.wiring ?? "",
      motorStarter: editData.electrical?.motorStarter ?? "",
      battery: editData.electrical?.battery ?? "",
      lights: editData.electrical?.lights ?? "",
      controlPanel: editData.electrical?.controlPanel ?? "",
    },
  } as any);
}, [editData, reset]);

  // ─── Submit ────────────────────────────────────────────────────────────
  // ─── Submit ────────────────────────────────────────────────────────────
const onSubmit = async (data: ImplementConditionType) => {
  try {
    if (!implementVariantId) {
      toast.warning(
        "No implement variant found. Please save basic information first.",
      );
      return;
    }

    // ✅ Nested payload — EquipmentVariant.mechanical & .electrical (Json) me save hoga
    const payload = {
      overallCondition: data.overallCondition,
      oilLeakage: data.oilLeakage,
      workingCondition: data.workingCondition,

      mechanical: {
        mainMachineCondition: data.mechanical.mainMachineCondition,
        driveSystem: data.mechanical.driveSystem,
        beltChainCondition: data.mechanical.beltChainCondition,
        bearingCondition: data.mechanical.bearingCondition,
        gearboxCondition: data.mechanical.gearboxCondition,
      },

      electrical: {
        wiring: data.electrical?.wiring || null,
        motorStarter: data.electrical?.motorStarter || null,
        battery: data.electrical?.battery || null,
        lights: data.electrical?.lights || null,
        controlPanel: data.electrical?.controlPanel || null,
      },

      currentStep: 2,
    };

    await apiHelper.put(
      `${API_BASE}/${implementVariantId}/save-step`,
      payload,
    );

    implementFormCtx.dispatch({
      type: "SET_FORM_DATA",
      payload: { Condition: data },
    });

    implementFormCtx.dispatch({
      type: "SET_STEP_STATUS",
      payload: { Condition: { isDone: true } },
    });

    toast.success("Condition details saved successfully!");
    setCurrentStep(3);
  } catch (error: any) {
    console.error("Condition Save Error:", error);
    toast.error(
      error.response?.data?.message ||
        "Failed to save condition details. Please try again.",
    );
  }
};

  // Radio card (Overall / Oil Leakage / Working Condition)
  const renderRadioCards = (
    name: "overallCondition" | "oilLeakage" | "workingCondition",
    options: { label: string; value: string; description?: string }[],
    gridCls: string,
  ) => (
    <div className={`grid gap-4 ${gridCls}`}>
      {options.map((option) => {
        const selected = watch(name) === option.value;
        return (
          <Controller
            key={option.value}
            name={name}
            control={control}
            render={({ field }) => (
              <label
                className={`relative flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-all ${
                  selected
                    ? "border-primary-500 bg-primary/10"
                    : "border-gray-300 hover:border-primary-300"
                }`}
              >
                <input
                  type="radio"
                  value={option.value}
                  checked={field.value === option.value}
                  onChange={() => field.onChange(option.value)}
                  className="hidden"
                />

                {selected && (
                  <CheckCircle className="text-primary-500 absolute top-3 right-3 h-5 w-5" />
                )}

                <div>
                  <h4 className="font-medium">{option.label}</h4>
                  {option.description && (
                    <p className="text-sm text-gray-500">
                      {option.description}
                    </p>
                  )}
                </div>
              </label>
            )}
          />
        );
      })}
    </div>
  );

  // ----------------------------------------------------------------------
  return (
    <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
      <div className="mt-6 space-y-8">
        {/* ─── Overall Condition ──────────────────────────────────── */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">Overall Condition</h3>
          {renderRadioCards(
            "overallCondition",
            overallConditionOptions,
            "sm:grid-cols-2 lg:grid-cols-5",
          )}
          {errors?.overallCondition && (
            <p className="mt-2 text-sm text-red-500">
              {errors.overallCondition.message}
            </p>
          )}
        </div>

        {/* ─── Mechanical Condition ───────────────────────────────── */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">Mechanical Condition</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mechanicalFields.map((item) => (
              <div key={item.name}>
                <Controller
                  name={`mechanical.${item.name}`}
                  control={control}
                  render={({ field }) => (
                    <Combobox
                      data={mechanicalConditionOptions}
                      value={
                        mechanicalConditionOptions.find(
                          (o) => o.value === field.value,
                        ) || null
                      }
                      onChange={(option: any) => field.onChange(option?.value)}
                      displayField="label"
                      searchFields={["label"]}
                      placeholder="Select Condition"
                      label={item.label}
                      error={errors?.mechanical?.[item.name]?.message}
                    />
                  )}
                />
              </div>
            ))}
          </div>
        </div>

        {/* ─── Oil Leakage ────────────────────────────────────────── */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">Oil Leakage</h3>
          {renderRadioCards("oilLeakage", oilLeakageOptions, "sm:grid-cols-2")}
          {errors?.oilLeakage && (
            <p className="mt-2 text-sm text-red-500">
              {errors.oilLeakage.message}
            </p>
          )}
        </div>

        {/* ─── Working Condition ──────────────────────────────────── */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">Working Condition</h3>
          {renderRadioCards(
            "workingCondition",
            workingConditionOptions,
            "sm:grid-cols-2 lg:grid-cols-4",
          )}
          {errors?.workingCondition && (
            <p className="mt-2 text-sm text-red-500">
              {errors.workingCondition.message}
            </p>
          )}
        </div>

        {/* ─── Electrical ─────────────────────────────────────────── */}
        <div>
          <h3 className="mb-4 text-lg font-semibold">Electrical</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {electricalFields.map((item) => (
              <div key={item.name}>
                <Controller
                  name={`electrical.${item.name}`}
                  control={control}
                  render={({ field }) => (
                    <Combobox
                      data={electricalOptions}
                      value={
                        electricalOptions.find(
                          (o) => o.value === field.value,
                        ) || null
                      }
                      onChange={(option: any) => field.onChange(option?.value)}
                      displayField="label"
                      searchFields={["label"]}
                      placeholder="Select Condition"
                      label={item.label}
                      error={errors?.electrical?.[item.name]?.message}
                    />
                  )}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-between">
        <Button
          type="button"
          variant="outlined"
          className="min-w-28"
          onClick={() => setCurrentStep(1)}
        >
          Previous
        </Button>
        <Button type="submit" className="min-w-28" color="primary">
          {isEditMode ? "Update & Next" : "Save & Next"}
        </Button>
      </div>
    </form>
  );
}